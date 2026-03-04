import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Database,
  Copy,
  Play,
  Sparkles,
  Loader2,
  Download,
  CheckCircle2,
  AlertTriangle,
  Code2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface SQLInjectorProps {
  data: Record<string, unknown>[];
  columns: string[];
  columnTypes: Record<string, "numeric" | "categorical" | "date">;
  datasetName: string;
}

interface QueryResult {
  columns: string[];
  rows: Record<string, unknown>[];
  error?: string;
}

const SQLInjector = ({ data, columns, columnTypes, datasetName }: SQLInjectorProps) => {
  const [activeTab, setActiveTab] = useState("schema");
  const [generatedQueries, setGeneratedQueries] = useState<{ label: string; sql: string }[]>([]);
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  const [customQuery, setCustomQuery] = useState("");
  const [generating, setGenerating] = useState(false);
  const [running, setRunning] = useState(false);

  const tableName = useMemo(() =>
    datasetName.replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase(),
    [datasetName]
  );

  const inferSqlType = (col: string): string => {
    const type = columnTypes[col];
    if (type === "numeric") return "NUMERIC";
    if (type === "date") return "TIMESTAMP";
    const samples = data.slice(0, 20).map((r) => String(r[col] || ""));
    const maxLen = Math.max(...samples.map((s) => s.length), 1);
    return maxLen > 255 ? "TEXT" : `VARCHAR(${Math.min(maxLen * 2, 255)})`;
  };

  const createTableSQL = useMemo(() => {
    const cols = columns.map((col) => {
      const sqlType = inferSqlType(col);
      const colName = col.replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase();
      return `  ${colName} ${sqlType}`;
    });
    return `CREATE TABLE ${tableName} (\n  id SERIAL PRIMARY KEY,\n${cols.join(",\n")}\n);`;
  }, [columns, columnTypes, tableName, data]);

  const insertSQL = useMemo(() => {
    const colNames = columns.map((c) => c.replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase());
    const rows = data.slice(0, 5).map((row) => {
      const vals = columns.map((col) => {
        const v = row[col];
        if (v === null || v === undefined) return "NULL";
        if (columnTypes[col] === "numeric" && !isNaN(Number(v))) return String(v);
        return `'${String(v).replace(/'/g, "''")}'`;
      });
      return `  (${vals.join(", ")})`;
    });
    return `INSERT INTO ${tableName} (${colNames.join(", ")})\nVALUES\n${rows.join(",\n")};\n\n-- ... ${data.length} total rows`;
  }, [columns, data, columnTypes, tableName]);

  const generateAnalyticalQueries = async () => {
    setGenerating(true);
    try {
      const numericCols = columns.filter((c) => columnTypes[c] === "numeric");
      const catCols = columns.filter((c) => columnTypes[c] === "categorical");

      const { data: result, error } = await supabase.functions.invoke("data-agent", {
        body: {
          message: `Generate 6 useful analytical SQL queries for a table "${tableName}" with columns: ${columns.map((c) => `${c} (${columnTypes[c] || "text"})`).join(", ")}. Include: 1) Summary statistics, 2) GROUP BY aggregation, 3) Window function, 4) HAVING filter, 5) Subquery, 6) CASE WHEN categorization. Return ONLY a JSON array of objects with "label" and "sql" keys. No markdown, no explanation, just the JSON array.`,
          data: data.slice(0, 5),
          columns,
          datasetName,
        },
      });

      if (error) throw error;

      const content = result?.choices?.[0]?.message?.content || result?.message || "";
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const queries = JSON.parse(jsonMatch[0]);
        setGeneratedQueries(queries);
        toast.success("Generated analytical queries");
      } else {
        // Fallback queries using actual columns
        setGeneratedQueries([
          {
            label: "Summary Statistics",
            sql: numericCols.length > 0
              ? `SELECT\n${numericCols.slice(0, 3).map((c) => `  ROUND(AVG(${c}), 2) AS avg_${c},\n  MIN(${c}) AS min_${c},\n  MAX(${c}) AS max_${c}`).join(",\n")}\nFROM ${tableName};`
              : `SELECT COUNT(*) AS total_rows\nFROM ${tableName};`,
          },
          {
            label: "Group By Count",
            sql: `SELECT ${catCols[0] || columns[0]}, COUNT(*) AS cnt\nFROM ${tableName}\nGROUP BY ${catCols[0] || columns[0]}\nORDER BY cnt DESC\nLIMIT 10;`,
          },
          {
            label: "Top Records",
            sql: `SELECT *\nFROM ${tableName}\n${numericCols[0] ? `ORDER BY ${numericCols[0]} DESC\n` : ""}LIMIT 20;`,
          },
        ]);
        toast.success("Generated fallback queries");
      }
    } catch (err) {
      console.error("Query generation error:", err);
      toast.error("Failed to generate queries");
    } finally {
      setGenerating(false);
    }
  };

  // Client-side SQL-like query execution
  const executeQuery = (sql: string) => {
    setRunning(true);
    try {
      const upperSql = sql.toUpperCase().trim();

      // Only support SELECT queries
      if (!upperSql.startsWith("SELECT")) {
        setQueryResult({
          columns: [],
          rows: [],
          error: "Only SELECT queries can be executed in the client-side runner. CREATE/INSERT statements are for reference only.",
        });
        setRunning(false);
        return;
      }

      const limitMatch = sql.match(/LIMIT\s+(\d+)/i);
      const orderMatch = sql.match(/ORDER\s+BY\s+(\w+)\s*(ASC|DESC)?/i);
      const groupMatch = sql.match(/GROUP\s+BY\s+([\w,\s]+?)(?:\s+HAVING|\s+ORDER|\s+LIMIT|;|$)/i);
      const selectMatch = sql.match(/SELECT\s+([\s\S]+?)\s+FROM/i);

      let resultData = [...data];
      const limit = limitMatch ? parseInt(limitMatch[1]) : 50;

      // Simple WHERE filtering
      const whereMatch = sql.match(/WHERE\s+([\s\S]+?)(?:\s+GROUP|\s+ORDER|\s+LIMIT|;|$)/i);
      if (whereMatch) {
        const condition = whereMatch[1].trim();
        // Simple equality: column = 'value' or column = number
        const eqMatch = condition.match(/(\w+)\s*=\s*'?([^';\s]+)'?/i);
        if (eqMatch) {
          const [, col, val] = eqMatch;
          const matchCol = columns.find((c) => c.toLowerCase() === col.toLowerCase());
          if (matchCol) {
            resultData = resultData.filter((r) => String(r[matchCol]) === val);
          }
        }
      }

      // GROUP BY aggregation
      if (groupMatch) {
        const groupCol = groupMatch[1].trim().split(",")[0].trim();
        const matchCol = columns.find((c) => c.toLowerCase() === groupCol.toLowerCase());
        if (matchCol) {
          const groups = new Map<string, number>();
          for (const row of resultData) {
            const key = String(row[matchCol] ?? "NULL");
            groups.set(key, (groups.get(key) || 0) + 1);
          }
          const groupedRows = Array.from(groups.entries())
            .map(([key, count]) => ({ [matchCol]: key, count }))
            .sort((a, b) => (b.count as number) - (a.count as number));

          setQueryResult({
            columns: [matchCol, "count"],
            rows: groupedRows.slice(0, limit),
          });
          setRunning(false);
          return;
        }
      }

      // ORDER BY
      if (orderMatch) {
        const col = orderMatch[1];
        const desc = orderMatch[2]?.toUpperCase() === "DESC";
        const matchCol = columns.find((c) => c.toLowerCase() === col.toLowerCase());
        if (matchCol) {
          resultData.sort((a, b) => {
            const av = Number(a[matchCol]) || 0;
            const bv = Number(b[matchCol]) || 0;
            return desc ? bv - av : av - bv;
          });
        }
      }

      resultData = resultData.slice(0, limit);

      // Determine columns to show
      let showCols = columns;
      if (selectMatch) {
        const selectPart = selectMatch[1].trim();
        if (selectPart !== "*") {
          const matched = columns.filter((c) =>
            selectPart.toLowerCase().includes(c.toLowerCase())
          );
          if (matched.length > 0) showCols = matched;
        }
      }

      setQueryResult({
        columns: showCols,
        rows: resultData.map((r) => {
          const row: Record<string, unknown> = {};
          showCols.forEach((c) => (row[c] = r[c]));
          return row;
        }),
      });
    } catch (err) {
      setQueryResult({
        columns: [],
        rows: [],
        error: `Query execution error: ${err instanceof Error ? err.message : "Unknown error"}`,
      });
    } finally {
      setRunning(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  const downloadResultsCSV = () => {
    if (!queryResult || queryResult.rows.length === 0) return;
    const headers = queryResult.columns.join(",");
    const rows = queryResult.rows.map((row) =>
      queryResult.columns.map((col) => {
        const val = String(row[col] ?? "");
        return val.includes(",") ? `"${val}"` : val;
      }).join(",")
    );
    const csv = [headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `query_results_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Results downloaded as CSV");
  };

  return (
    <div className="space-y-4">
      <Card className="border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-primary" />
              <CardTitle className="text-base">SQL Forge</CardTitle>
            </div>
            <Badge variant="outline" className="text-[10px]">
              {data.length} rows • {columns.length} cols
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full grid grid-cols-3">
              <TabsTrigger value="schema" className="text-xs">Schema</TabsTrigger>
              <TabsTrigger value="queries" className="text-xs">Queries</TabsTrigger>
              <TabsTrigger value="runner" className="text-xs">Runner</TabsTrigger>
            </TabsList>

            <TabsContent value="schema" className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-foreground">CREATE TABLE</span>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(createTableSQL)}>
                    <Copy className="w-3.5 h-3.5 mr-1" /> Copy
                  </Button>
                </div>
                <pre className="bg-secondary/50 border border-border rounded-lg p-3 text-xs font-mono text-foreground overflow-x-auto">
                  {createTableSQL}
                </pre>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-foreground">INSERT (sample)</span>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(insertSQL)}>
                    <Copy className="w-3.5 h-3.5 mr-1" /> Copy
                  </Button>
                </div>
                <pre className="bg-secondary/50 border border-border rounded-lg p-3 text-xs font-mono text-foreground overflow-x-auto max-h-48">
                  {insertSQL}
                </pre>
              </div>

              <div>
                <span className="text-xs font-semibold text-foreground mb-2 block">Column Mapping</span>
                <div className="border border-border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs py-2">Column</TableHead>
                        <TableHead className="text-xs py-2">Type</TableHead>
                        <TableHead className="text-xs py-2">SQL Type</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {columns.slice(0, 15).map((col) => (
                        <TableRow key={col}>
                          <TableCell className="text-xs py-1.5 font-mono">{col}</TableCell>
                          <TableCell className="text-xs py-1.5">
                            <Badge variant="outline" className="text-[10px]">
                              {columnTypes[col] || "text"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs py-1.5 font-mono text-muted-foreground">
                            {inferSqlType(col)}
                          </TableCell>
                        </TableRow>
                      ))}
                      {columns.length > 15 && (
                        <TableRow>
                          <TableCell colSpan={3} className="text-xs text-center text-muted-foreground py-2">
                            +{columns.length - 15} more columns
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="queries" className="mt-4 space-y-4">
              <Button
                onClick={generateAnalyticalQueries}
                disabled={generating}
                className="w-full"
                size="sm"
              >
                {generating ? (
                  <><Loader2 className="w-3.5 h-3.5 animate-spin mr-2" /> Generating...</>
                ) : (
                  <><Sparkles className="w-3.5 h-3.5 mr-2" /> Generate Analytical Queries</>
                )}
              </Button>

              {generatedQueries.map((q, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-foreground">{q.label}</span>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => copyToClipboard(q.sql)}>
                        <Copy className="w-3 h-3" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => { setCustomQuery(q.sql); setActiveTab("runner"); }}>
                        <Play className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  <pre className="bg-secondary/50 border border-border rounded-lg p-3 text-[11px] font-mono text-foreground overflow-x-auto">
                    {q.sql}
                  </pre>
                </div>
              ))}

              {generatedQueries.length === 0 && !generating && (
                <div className="text-center py-8 text-muted-foreground">
                  <Code2 className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-sm">Click generate to create analytical SQL queries</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="runner" className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-medium text-foreground mb-1.5 block">SQL Query</label>
                <textarea
                  value={customQuery}
                  onChange={(e) => setCustomQuery(e.target.value)}
                  placeholder="SELECT * FROM your_table LIMIT 20;"
                  className="w-full h-28 bg-secondary/50 border border-border rounded-lg p-3 text-xs font-mono text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <Button
                onClick={() => executeQuery(customQuery)}
                disabled={running || !customQuery.trim()}
                size="sm"
              >
                {running ? (
                  <><Loader2 className="w-3.5 h-3.5 animate-spin mr-2" /> Running...</>
                ) : (
                  <><Play className="w-3.5 h-3.5 mr-2" /> Run Query</>
                )}
              </Button>

              {queryResult && (
                <div>
                  {queryResult.error ? (
                    <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                      <AlertTriangle className="w-4 h-4 text-destructive shrink-0" />
                      <p className="text-xs text-destructive">{queryResult.error}</p>
                    </div>
                  ) : (
                    <div className="border border-border rounded-lg overflow-hidden">
                      <div className="flex items-center justify-between px-3 py-2 bg-secondary/30 border-b border-border">
                        <span className="text-[10px] text-muted-foreground">
                          <CheckCircle2 className="w-3 h-3 inline mr-1 text-emerald-500" />
                          {queryResult.rows.length} rows returned
                        </span>
                        <Button variant="ghost" size="sm" onClick={downloadResultsCSV} className="h-6 text-[10px]">
                          <Download className="w-3 h-3 mr-1" /> CSV
                        </Button>
                      </div>
                      <ScrollArea className="max-h-64">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              {queryResult.columns.map((col) => (
                                <TableHead key={col} className="text-[10px] py-1.5 whitespace-nowrap">{col}</TableHead>
                              ))}
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {queryResult.rows.slice(0, 30).map((row, i) => (
                              <TableRow key={i}>
                                {queryResult.columns.map((col) => (
                                  <TableCell key={col} className="text-[10px] py-1 whitespace-nowrap">
                                    {String(row[col] ?? "")}
                                  </TableCell>
                                ))}
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </ScrollArea>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default SQLInjector;
