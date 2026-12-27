import { memo, useMemo } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Funnel, FunnelChart, LabelList, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Scatter, ScatterChart, Tooltip, Treemap, XAxis, YAxis, ZAxis } from "recharts";
import { computeTile, type StudioTile } from "@/lib/studioLayout";
import { measureLabel, type FieldInfo, type Row } from "@/lib/queryEngine";
import { datasetCurrency } from "@/lib/datasetLibrary";
import { formatCurrency, formatNumber, type CurrencyCode } from "@/lib/format";

const colors = ["hsl(var(--primary))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))"];
/** `currency` is the tile's dataset currency. "INR" is the old name of the currency format and now follows the dataset. */
export function formatValue(value: number | null, tile: StudioTile, currency: CurrencyCode = datasetCurrency(tile.datasetId)) {
  if (value === null) return "—";
  const number = tile.formatting?.number;
  if (number === "percent") return `${formatNumber(value)}%`;
  if (number === "currency" || number === "INR") return formatCurrency(value, currency);
  return formatNumber(value, number === "compact" ? { notation: "compact" } : {});
}
function VisualChart({ tile: t, rows, fields, onSelect, currency }: { tile: StudioTile; rows: Row[]; fields: FieldInfo[]; onSelect?: (label?:string,series?:string)=>void; currency?: CurrencyCode }) {
  const result = useMemo(()=>computeTile(t, rows, fields),[t,rows,fields]);
  const select = (state:unknown) => {if(!onSelect || !state || typeof state!=="object")return;const s=state as {activeLabel?:unknown;activePayload?:{payload?:{label?:unknown;series?:unknown}}[]};const p=s.activePayload?.[0]?.payload;const label=p?.label ?? s.activeLabel;if(label!==undefined)onSelect(String(label),typeof p?.series==="string"?p.series:undefined)};
  if (!result.matchedRows) return <p className="py-8 text-sm text-muted-foreground">No records match these filters. Edit the filters to continue.</p>;
  if (result.data.every(d => d.value === null)) return <p className="py-8 text-sm text-muted-foreground">No valid values in this measure. Choose another field or calculation.</p>;
  if (["kpi", "statistic"].includes(t.kind)) return <p className="mt-3 text-3xl font-semibold tabular-nums">{formatValue(result.value, t, currency)}</p>;
  if (["pie", "donut", "funnel", "treemap"].includes(t.kind) && result.data.some(d => (d.value ?? 0) < 0)) return <p className="py-8 text-sm text-destructive">This chart requires non-negative values. Choose a bar chart or change the filter.</p>;
  const color = `hsl(var(--${t.formatting?.color ?? "primary"}))`;
  const series = [...new Set(result.data.map(d => d.series).filter((s): s is string => Boolean(s)))];
  const pivot = new Map<string, Record<string, string | number | null>>();
  result.data.forEach(d => { const row = pivot.get(d.label) ?? { label: d.label }; row[d.series ?? "value"] = d.value; pivot.set(d.label, row); });
  if (t.kind === "matrix" || t.kind === "heatmap") {
    const maximum = Math.max(...result.data.map(d => Math.abs(d.value ?? 0)), 1);
    return <div className="mt-3 overflow-auto max-h-80"><table className="w-full text-sm"><thead><tr><th className="text-left p-2">{t.dimension}</th>{series.map(s => <th className="p-2" key={s}>{s}</th>)}</tr></thead><tbody>{[...pivot.values()].map(r => <tr key={String(r.label)} className="border-t border-border"><th className="text-left p-2 font-normal">{r.label}</th>{series.map(s => <td key={s} className={`text-right p-2 tabular-nums ${t.kind === "heatmap" && Math.abs(Number(r[s]) || 0) / maximum > .5 ? "bg-accent text-accent-foreground" : ""}`}>{formatValue(typeof r[s] === "number" ? r[s] : null, t, currency)}</td>)}</tr>)}</tbody></table></div>;
  }
  if (t.kind === "table") return <div className="mt-3 overflow-auto max-h-80"><table className="w-full text-sm"><thead><tr><th className="text-left py-2">{t.dimension}</th>{t.legend && <th>{t.legend}</th>}<th className="text-right">{measureLabel(t.measure)}</th></tr></thead><tbody>{result.data.map((d, i) => <tr key={i} className="border-t border-border"><td className="py-2">{d.label}</td>{t.legend && <td>{d.series}</td>}<td className="text-right tabular-nums">{formatValue(d.value, t, currency)}</td></tr>)}</tbody></table></div>;
  const data = t.kind === "stacked-bar" ? [...pivot.values()] : result.data;
  const grid = <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />;
  const tooltip = <Tooltip formatter={(v: number) => formatValue(v, t, currency)} />;
  const legend = t.formatting?.showLegend !== false ? <Legend /> : null;
  let chart;
  if (t.kind === "line") chart = <LineChart data={data} onClick={select}>{grid}<XAxis dataKey="label" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} />{tooltip}{legend}<Line isAnimationActive={false} dataKey="value" name={measureLabel(t.measure)} stroke={color} strokeWidth={2} dot={false}>{t.formatting?.labels && <LabelList dataKey="value" position="top" />}</Line></LineChart>;
  else if (t.kind === "area") chart = <AreaChart data={data} onClick={select}>{grid}<XAxis dataKey="label" /><YAxis />{tooltip}{legend}<Area isAnimationActive={false} dataKey="value" name={measureLabel(t.measure)} stroke={color} fill={color} fillOpacity={.15} /></AreaChart>;
  else if (["pie", "donut"].includes(t.kind)) chart = <PieChart>{tooltip}{legend}<Pie isAnimationActive={false} data={result.data} dataKey="value" nameKey="label" innerRadius={t.kind === "donut" ? 55 : 0} outerRadius={90} label={t.formatting?.labels} onClick={(d: {label?:string})=>d.label!==undefined&&onSelect?.(d.label)}>{result.data.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}</Pie></PieChart>;
  else if (["scatter", "bubble"].includes(t.kind)) chart = <ScatterChart>{grid}<XAxis type="number" dataKey="x" name={t.dimension} /><YAxis type="number" dataKey="value" name={t.measure.field} />{t.kind === "bubble" && <ZAxis type="number" dataKey="size" range={[30, 300]} />}{tooltip}<Scatter isAnimationActive={false} data={result.data.map(d => ({ ...d, x: Number(d.label) }))} fill={color} /></ScatterChart>;
  else if (t.kind === "funnel") chart = <FunnelChart>{tooltip}<Funnel data={result.data} dataKey="value" nameKey="label" fill={color}><LabelList dataKey="label" position="right" /></Funnel></FunnelChart>;
  else if (t.kind === "treemap") chart = <Treemap data={result.data.map(d => ({ name: d.label, size: d.value }))} dataKey="size" nameKey="name" fill={color}>{tooltip}</Treemap>;
  else if (t.kind === "waterfall") { let running = 0; const steps = result.data.map(d => { const start = running; running += d.value ?? 0; return { ...d, range: [Math.min(start, running), Math.max(start, running)] }; }); chart = <BarChart data={steps} onClick={select}>{grid}<XAxis dataKey="label" /><YAxis /><Tooltip /><Bar dataKey="range" name="Running change" fill={color} /></BarChart>; }
  else chart = <BarChart data={data} onClick={select} layout={t.kind === "horizontal-bar" ? "vertical" : "horizontal"}>{grid}<XAxis type={t.kind === "horizontal-bar" ? "number" : "category"} dataKey={t.kind === "horizontal-bar" ? undefined : "label"} tick={{ fontSize: 11 }} /><YAxis type={t.kind === "horizontal-bar" ? "category" : "number"} dataKey={t.kind === "horizontal-bar" ? "label" : undefined} width={t.kind === "horizontal-bar" ? 95 : 55} tick={{ fontSize: 11 }} />{tooltip}{legend}{(t.kind === "stacked-bar" ? series : ["value"]).map((s, i) => <Bar isAnimationActive={false} key={s} dataKey={s} stackId={t.kind === "stacked-bar" ? "series" : undefined} name={s === "value" ? measureLabel(t.measure) : s} fill={series.length ? colors[i % colors.length] : color} radius={[3, 3, 0, 0]}>{t.formatting?.labels && <LabelList dataKey={s} position="top" />}</Bar>)}</BarChart>;
  return <div className={t.height === "tall" ? "mt-3 h-96" : "mt-3 h-64"}><ResponsiveContainer width="100%" height="100%">{chart}</ResponsiveContainer></div>;
}
export default memo(VisualChart);
