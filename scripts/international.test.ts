import { expect, test } from "bun:test";
import { detectDateOrder, parseDateValue } from "../src/lib/dates";
import { CURRENCIES, defaultCurrency, defaultDateOrder, formatCurrency } from "../src/lib/format";
import { inferFields, runQuery } from "../src/lib/queryEngine";

const ymd = (d: Date | null) => d ? [d.getFullYear(), d.getMonth() + 1, d.getDate()] : null;

test("an ambiguous date follows the chosen order", () => {
  expect(ymd(parseDateValue("03/04/2024", "dmy"))).toEqual([2024, 4, 3]);
  expect(ymd(parseDateValue("03/04/2024", "mdy"))).toEqual([2024, 3, 4]);
  expect(ymd(parseDateValue("3-4-24", "dmy"))).toEqual([2024, 4, 3]);
});

test("a date that can only be read one way ignores the chosen order", () => {
  expect(ymd(parseDateValue("25/12/2024", "mdy"))).toEqual([2024, 12, 25]);
  expect(ymd(parseDateValue("12/25/2024", "dmy"))).toEqual([2024, 12, 25]);
  expect(ymd(parseDateValue("2024-03-05", "dmy"))).toEqual([2024, 3, 5]);
  expect(parseDateValue("31/02/2024", "dmy")).toBeNull();
  expect(parseDateValue("hello", "dmy")).toBeNull();
});

test("a column is ambiguous only when none of its dates settles the order", () => {
  expect(detectDateOrder(["03/04/2024", "05/06/2024"])).toMatchObject({ order: null, ambiguous: true, example: "03/04/2024" });
  expect(detectDateOrder(["03/04/2024", "25/04/2024"])).toMatchObject({ order: "dmy", ambiguous: false });
  expect(detectDateOrder(["03/04/2024", "04/25/2024"])).toMatchObject({ order: "mdy", ambiguous: false });
  expect(detectDateOrder(["2024-03-04"])).toMatchObject({ order: null, ambiguous: false });
});

test("monthly totals change with the day-first or month-first choice", () => {
  const rows = [{ Date: "03/04/2024", Sales: 100 }, { Date: "05/04/2024", Sales: 50 }];
  const total = (order: "dmy" | "mdy") => {
    const fields = inferFields(["Date", "Sales"], rows, order);
    expect(fields[0]).toMatchObject({ type: "date", ambiguousDates: true, dateOrder: order });
    return runQuery(rows, { dimensions: ["Date"], measures: [{ field: "Sales", agg: "sum" }], filters: [], dateGrain: "month" }, fields).rows;
  };
  expect(total("dmy")).toEqual([{ Date: "2024-04", "Total Sales": 150 }]);
  expect(total("mdy")).toEqual([{ Date: "2024-03", "Total Sales": 100 }, { Date: "2024-05", "Total Sales": 50 }]);
});

test("a column with one unambiguous date is read that way throughout", () => {
  const rows = [{ Date: "03/04/2024" }, { Date: "25/04/2024" }];
  const fields = inferFields(["Date"], rows, "mdy");
  expect(fields[0]).toMatchObject({ type: "date", dateOrder: "dmy", ambiguousDates: false });
});

test("datasets can use USD, EUR, GBP, INR or AED, and nothing defaults to INR outside India", () => {
  expect([...CURRENCIES]).toEqual(["USD", "EUR", "GBP", "INR", "AED"]);
  expect(defaultCurrency(["en-US"])).toBe("USD");
  expect(defaultCurrency(["de-DE"])).toBe("EUR");
  expect(defaultCurrency(["en-GB"])).toBe("GBP");
  expect(defaultCurrency(["ar-AE"])).toBe("AED");
  expect(defaultCurrency(["en-IN"])).toBe("INR");
  expect(defaultCurrency(["ja-JP"])).toBe("USD");
  expect(defaultCurrency(["en"])).toBe("USD");
  for (const c of CURRENCIES) expect(formatCurrency(1234.5, c)).toMatch(/1.?234/);
});

test("the default date order follows the browser language", () => {
  expect(defaultDateOrder("en-US")).toBe("mdy");
  expect(defaultDateOrder("en-GB")).toBe("dmy");
});
