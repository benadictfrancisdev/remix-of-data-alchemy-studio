import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import {
  Database,
  Search,
  Trash2,
  Loader2,
  Brain,
  Clock,
  Tag,
  Filter,
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface MemoryItem {
  id: string;
  context_type: string;
  dataset_name: string | null;
  title: string;
  content: any;
  tags: string[] | null;
  importance: string;
  created_at: string;
}

interface BusinessContextMemoryProps {
  datasetName?: string;
}

const BusinessContextMemory = ({ datasetName }: BusinessContextMemoryProps) => {
  const { user } = useAuth();
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    if (user) loadMemories();
  }, [user, datasetName]);

  const loadMemories = async () => {
    if (!user) return;
    try {
      let query = supabase
        .from("business_context_memory")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(100);

      if (datasetName) {
        query = query.eq("dataset_name", datasetName);
      }

      const { data, error } = await query;
      if (error) throw error;
      setMemories((data || []) as MemoryItem[]);
    } catch (err) {
      console.error("Failed to load memories:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteMemory = async (id: string) => {
    try {
      const { error } = await supabase.from("business_context_memory").delete().eq("id", id);
      if (error) throw error;
      setMemories(prev => prev.filter(m => m.id !== id));
      toast.success("Memory deleted");
    } catch { toast.error("Failed to delete"); }
  };

  const clearAll = async () => {
    if (!user) return;
    try {
      let query = supabase.from("business_context_memory").delete().eq("user_id", user.id);
      if (datasetName) query = query.eq("dataset_name", datasetName);
      const { error } = await query;
      if (error) throw error;
      setMemories([]);
      toast.success("All memories cleared");
    } catch { toast.error("Failed to clear"); }
  };

  const filtered = memories.filter(m => {
    const matchesSearch = !search || m.title.toLowerCase().includes(search.toLowerCase()) ||
      JSON.stringify(m.content).toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === "all" || m.context_type === filterType;
    return matchesSearch && matchesType;
  });

  const getTypeColor = (type: string) => {
    switch (type) {
      case "insight": return "bg-blue-500/10 text-blue-600 border-blue-500/20";
      case "analysis": return "bg-purple-500/10 text-purple-600 border-purple-500/20";
      case "narrative": return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
      case "action": return "bg-orange-500/10 text-orange-600 border-orange-500/20";
      case "kpi": return "bg-pink-500/10 text-pink-600 border-pink-500/20";
      default: return "bg-muted text-muted-foreground border-border";
    }
  };

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-primary" />
            <CardTitle className="text-base">Business Context Memory</CardTitle>
            <Badge variant="outline" className="text-xs">{memories.length} items</Badge>
          </div>
          {memories.length > 0 && (
            <Button size="sm" variant="ghost" onClick={clearAll} className="text-destructive hover:text-destructive">
              <Trash2 className="w-3.5 h-3.5 mr-1" />Clear
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search memories..." className="pl-9 h-9" />
          </div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[130px] h-9">
              <Filter className="w-3.5 h-3.5 mr-1" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="insight">Insights</SelectItem>
              <SelectItem value="analysis">Analysis</SelectItem>
              <SelectItem value="narrative">Narratives</SelectItem>
              <SelectItem value="action">Actions</SelectItem>
              <SelectItem value="kpi">KPIs</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Brain className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No memories yet. Use AI features to build context automatically.</p>
          </div>
        ) : (
          <ScrollArea className="h-[350px]">
            <div className="space-y-2">
              {filtered.map(m => (
                <div key={m.id} className="p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors group">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{m.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {typeof m.content === "object" ? (m.content.description || m.content.executive_summary || JSON.stringify(m.content).slice(0, 100)) : String(m.content).slice(0, 100)}
                      </p>
                    </div>
                    <Button size="icon" variant="ghost" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => deleteMemory(m.id)}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <Badge className={`text-[10px] ${getTypeColor(m.context_type)}`}>{m.context_type}</Badge>
                    {m.dataset_name && <Badge variant="outline" className="text-[10px]">{m.dataset_name}</Badge>}
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1 ml-auto">
                      <Clock className="w-3 h-3" />
                      {new Date(m.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};

export default BusinessContextMemory;
