import { strict as assert } from "node:assert";
import { createAnalysisContext, contextKey, describeScope, fingerprintRows } from "../src/lib/analysisContext";
import { trimDatasetText } from "../src/lib/cleanDataset";

class StorageMock {
  map = new Map<string, string>();
  fail = false;
  getItem(key: string) { return this.map.get(key) ?? null; }
  setItem(key: string, value: string) { if (this.fail) throw new Error("quota exceeded"); this.map.set(key, value); }
  removeItem(key: string) { this.map.delete(key); }
}
const local = new StorageMock();
const session = new StorageMock();
Object.assign(globalThis, { localStorage: local, sessionStorage: session, window: new EventTarget() });
const library = await import("../src/lib/datasetLibrary");
const memory = await import("../src/lib/insightMemory");
let count = 0;
const check = (name: string, fn: () => void) => { fn(); count++; console.log(`ok - ${name}`); };
const columns = ["amount", "label"];
const rows = [{ amount: 1, label: " a " }, { amount: 2, label: "b" }, { amount: 3, label: "c" }];
library.setDatasetOwner("user-a");
let notifications = 0;
const unsubscribe = library.subscribeDatasets(() => notifications++);
const first = library.saveDataset({ id: "a", name: "same", columns, rows, rowCount: 100 });
check("original and retained counts remain distinct", () => { assert.equal(first.rowCount, 100); assert.equal(first.sampledRowCount, 3); });
check("same-tab change notification", () => assert.equal(notifications, 1));
const second = library.saveDataset({ id: "b", name: "same", columns, rows: [{ amount: 99, label: "different" }] });
check("same-name distinct identities preserved", () => assert.equal(library.listDatasets().length, 2));
check("stale report completion cannot write into new dataset findings", () => {
  library.setActiveDataset("a");
  const scope = memory.captureFindingScope("same", columns, rows);
  library.setActiveDataset("b");
  memory.recordFinding("same", "full_report", { headline: "Old report", confidence: 0.5 } as any, scope);
  assert.equal(memory.readFindings("same").length, 0);
});
check("filtered result cannot become whole-dataset memory", () => {
  library.setActiveDataset("a");
  assert.equal(memory.captureFindingScope("same", columns, rows.slice(0, 1)), null);
});
check("dataset switching changes active source", () => { library.setActiveDataset("a"); assert.equal(library.getActiveDataset()?.id, "a"); });
check("content change in middle row invalidates version", () => {
  const changed = rows.map((row, i) => i === 1 ? { ...row, amount: 200 } : row);
  assert.notEqual(fingerprintRows(columns, rows), fingerprintRows(columns, changed));
});
check("nested value changes invalidate fingerprint", () => assert.notEqual(fingerprintRows(["object"], [{ object: { x: 1 } }]), fingerprintRows(["object"], [{ object: { x: 2 } }])));
check("cleaning preserves numeric types, nulls, duplicates and row count", () => {
  const input = [{ amount: null, label: " a " }, { amount: 2, label: "b" }, { amount: 2, label: "b" }];
  const cleaned = trimDatasetText(input);
  assert.equal(cleaned.rows.length, 3); assert.equal(cleaned.rows[0].amount, null);
  assert.equal(cleaned.rows[1].amount, 2); assert.equal(cleaned.rows[0].label, "a"); assert.equal(cleaned.changedRows, 1);
});
const cleaned = trimDatasetText(rows).rows;
library.saveDataset({ ...first, cleanedRows: cleaned });
check("cleaned data persists and raw is preserved", () => {
  const loaded = library.getActiveDataset(); assert.ok(loaded);
  assert.equal(loaded.state, "cleaned"); assert.equal(loaded.rows[0].label, " a ");
  assert.equal(library.getEffectiveRows(loaded)[0].label, "a");
});
check("raw/cleaned results have incompatible context keys", () => {
  const base = { id: "a", name: "same", columns, rows };
  assert.notEqual(contextKey(createAnalysisContext(base)), contextKey(createAnalysisContext({ ...base, state: "cleaned" })));
});
check("sampling disclosure reports actual scope", () => {
  const context = createAnalysisContext({ ...first, analyzedRowCount: 2 });
  assert.equal(context.sampled, true); assert.equal(context.analyzedRowCount, 2); assert.match(describeScope(context), /Sample/);
});
check("unknown original count remains unavailable", () => assert.equal(createAnalysisContext({ name: "unknown", columns, rows }).originalRowCount, null));
check("library does not invent total for a connector without row count", () => {
  const connector = library.saveDataset({ id: "connector", name: "connector", columns, rows });
  assert.equal(connector.rowCount, null);
  library.setActiveDataset("a");
});
check("empty cleaned data is not replaced with raw rows", () => {
  const empty = library.saveDataset({ ...first, cleanedRows: [] });
  assert.equal(library.getEffectiveRows(empty).length, 0); assert.equal(empty.state, "cleaned");
});
check("failed save is visible and previous data survives", () => {
  local.fail = true;
  assert.throws(() => library.saveDataset({ id: "failed", name: "failure", columns, rows }), /quota/);
  local.fail = false; assert.equal(library.getActiveDataset()?.id, "a"); assert.equal(library.listDatasets().some(d => d.id === "failed"), false);
});
check("save recovery succeeds", () => { library.saveDataset({ id: "retry", name: "retry", columns, rows }); assert.equal(library.getActiveDataset()?.id, "retry"); });
check("cross-user data and mirrors isolated", () => {
  library.setDatasetOwner("user-b"); assert.equal(library.listDatasets().length, 0); assert.equal(library.getActiveDataset(), null);
  assert.equal(session.getItem("spacebot-data-context"), null); assert.equal(local.getItem("spaceforge-decision-dataset"), null);
});
check("owner reload preserves previous account copy", () => { library.setDatasetOwner("user-a"); assert.equal(library.getActiveDataset()?.id, "retry"); });
check("legacy data never adopted into a different account", () => {
  local.setItem("spaceforge-dataset-library", JSON.stringify([first]));
  library.setDatasetOwner("user-c"); assert.equal(library.listDatasets().length, 0);
});
check("null-heavy empty datasets remain safe", () => {
  const context = createAnalysisContext({ name: "empty", columns, rows: [] }); assert.equal(context.analyzedRowCount, 0);
  assert.doesNotThrow(() => fingerprintRows(columns, [{ amount: null, label: undefined }]));
});
check("filters invalidate result scope", () => {
  assert.notEqual(contextKey(createAnalysisContext({ ...first, filters: { min: 0 } })), contextKey(createAnalysisContext({ ...first, filters: { min: 1 } })));
});
check("removal clears current decision and assistant mirrors", () => {
  library.setDatasetOwner("user-a"); library.clearAllDatasets();
  assert.equal(library.getActiveDataset(), null); assert.equal(session.getItem("spacebot-data-context"), null);
});
check("browser library retains at most eight datasets", () => {
  for (let i = 0; i < 9; i++) library.saveDataset({ id: `limit-${i}`, name: `limit-${i}`, columns, rows, rowCount: 3 });
  assert.equal(library.listDatasets().length, 8);
  assert.equal(library.listDatasets().some(d => d.id === "limit-0"), false);
});
check("browser row cap retains 5000 rows and discloses original 5001", () => {
  const large = library.saveDataset({ id: "large", name: "large", columns, rows: Array.from({ length: 5001 }, (_, amount) => ({ amount, label: "x" })), rowCount: 5001 });
  assert.equal(large.rows.length, 5000); assert.equal(large.rowCount, 5001);
  assert.equal(createAnalysisContext(large).sampled, true);
});
check("legacy unpacked library still loads", () => {
  library.setDatasetOwner("legacy-user");
  local.setItem(library.datasetStorageKey("spaceforge-dataset-library"), JSON.stringify([{ ...first, id: "old", rows }]));
  const loaded = library.listDatasets(); assert.equal(loaded.length, 1); assert.equal(loaded[0].rows[2].label, "c");
  library.setDatasetOwner("user-a");
});
check("packed rows round-trip nulls, missing keys and nested values", () => {
  const input = [{ a: null, b: { x: 1 } }, { a: 2 }, { c: "z" }];
  assert.deepEqual(library.unpackRows(library.packRows(input)), input);
});
check("active rows are not duplicated into other storage keys", () => {
  library.saveDataset({ id: "mirror", name: "mirror", columns, rows });
  assert.equal(local.getItem("spaceforge-decision-dataset"), null);
  assert.equal(session.getItem("spaceforge-decision-dataset"), null);
});
class QuotaStorage extends StorageMock {
  constructor(public limit: number) { super(); }
  setItem(key: string, value: string) {
    let total = value.length; for (const [k, v] of this.map) if (k !== key) total += v.length;
    if (total > this.limit) throw new Error("QuotaExceededError"); this.map.set(key, value);
  }
}
const wide = (n: number, tag: string) => Array.from({ length: n }, (_, i) => ({ amount: i, label: `${tag}-${"x".repeat(40)}` }));
check("new upload evicts oldest datasets instead of failing when storage is full", () => {
  const quota = new QuotaStorage(60_000); Object.assign(globalThis, { localStorage: quota });
  library.setDatasetOwner("quota-user");
  library.saveDataset({ id: "sample-1", name: "Sample 1", columns, rows: wide(500, "s1") });
  library.saveDataset({ id: "sample-2", name: "Sample 2", columns, rows: wide(500, "s2") });
  const mine = library.saveDataset({ id: "mine", name: "My data", columns, rows: wide(600, "me"), rowCount: 600 });
  assert.equal(library.getActiveDataset()?.id, "mine");
  assert.equal(library.getActiveDataset()?.rows.length, 600);
  assert.ok(mine.storage.evicted.includes("Sample 1"));
  assert.equal(library.listDatasets().some(d => d.id === "sample-1"), false);
});
check("oversized single upload keeps a disclosed sample instead of the old sample data", () => {
  const quota = new QuotaStorage(60_000); Object.assign(globalThis, { localStorage: quota });
  library.setDatasetOwner("quota-user-2");
  library.saveDataset({ id: "sample", name: "Sample", columns, rows: wide(200, "s") });
  const big = library.saveDataset({ id: "big", name: "Big", columns, rows: wide(4000, "b") });
  assert.equal(library.getActiveDataset()?.id, "big");
  assert.ok(big.storage.trimmedTo !== null && big.storage.trimmedTo < 4000);
  assert.equal(big.rowCount, 4000);
  assert.equal(createAnalysisContext(big).sampled, true);
  Object.assign(globalThis, { localStorage: local });
});
unsubscribe();
console.log(`All ${count} dataset-continuity checks passed`);