import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  Zap,
  Plus,
  Bell,
  Webhook,
  LayoutDashboard,
  Mail,
  Trash2,
  Loader2,
  Play,
  Pause,
  Activity,
  CheckCircle2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface AutomationRule {
  id: string;
  action_type: string;
  trigger_condition: {
    metric?: string;
    operator?: string;
    threshold?: number;
    description?: string;
  };
  action_config: {
    webhook_url?: string;
    email?: string;
    message_template?: string;
    dashboard_action?: string;
  };
  is_active: boolean;
  trigger_count: number;
  last_triggered_at: string | null;
  dataset_name: string | null;
}

interface CrossSystemAutomationProps {
  data: Record<string, unknown>[];
  columns: string[];
  datasetName: string;
  onDashboardUpdate?: (action: string) => void;
}

const CrossSystemAutomation = ({ data, columns, datasetName, onDashboardUpdate }: CrossSystemAutomationProps) => {
  const { user } = useAuth();
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);

  // New rule form state
  const [newRule, setNewRule] = useState({
    action_type: "email_alert",
    metric: "",
    operator: "greater_than",
    threshold: 0,
    description: "",
    webhook_url: "",
    email: "",
    message_template: "Alert: {{metric}} is {{value}} (threshold: {{threshold}})",
    dashboard_action: "highlight",
  });

  useEffect(() => {
    if (user) loadRules();
  }, [user]);

  const loadRules = async () => {
    if (!user) return;
    try {
      const { data: rulesData, error } = await supabase
        .from("automation_actions")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setRules((rulesData || []).map((r: any) => ({
        ...r,
        trigger_condition: r.trigger_condition as AutomationRule["trigger_condition"],
        action_config: r.action_config as AutomationRule["action_config"],
      })));
    } catch (err) {
      console.error("Failed to load rules:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const createRule = async () => {
    if (!user) return;
    try {
      const { error } = await supabase.from("automation_actions").insert({
        user_id: user.id,
        action_type: newRule.action_type,
        trigger_condition: {
          metric: newRule.metric,
          operator: newRule.operator,
          threshold: newRule.threshold,
          description: newRule.description,
        },
        action_config: {
          webhook_url: newRule.webhook_url,
          email: newRule.email,
          message_template: newRule.message_template,
          dashboard_action: newRule.dashboard_action,
        },
        dataset_name: datasetName,
      });

      if (error) throw error;
      toast.success("Automation rule created");
      setShowCreateDialog(false);
      loadRules();
    } catch (err) {
      console.error("Failed to create rule:", err);
      toast.error("Failed to create rule");
    }
  };

  const toggleRule = async (id: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from("automation_actions")
        .update({ is_active: isActive })
        .eq("id", id);
      if (error) throw error;
      setRules(prev => prev.map(r => r.id === id ? { ...r, is_active: isActive } : r));
    } catch { toast.error("Failed to update rule"); }
  };

  const deleteRule = async (id: string) => {
    try {
      const { error } = await supabase.from("automation_actions").delete().eq("id", id);
      if (error) throw error;
      setRules(prev => prev.filter(r => r.id !== id));
      toast.success("Rule deleted");
    } catch { toast.error("Failed to delete rule"); }
  };

  const evaluateRules = async () => {
    setIsEvaluating(true);
    let triggered = 0;

    for (const rule of rules.filter(r => r.is_active)) {
      const { metric, operator, threshold } = rule.trigger_condition;
      if (!metric) continue;

      const values = data.map(row => Number(row[metric])).filter(v => !isNaN(v));
      if (values.length === 0) continue;

      const currentValue = values.reduce((a, b) => a + b, 0) / values.length;
      let shouldTrigger = false;

      switch (operator) {
        case "greater_than": shouldTrigger = currentValue > (threshold || 0); break;
        case "less_than": shouldTrigger = currentValue < (threshold || 0); break;
        case "equals": shouldTrigger = Math.abs(currentValue - (threshold || 0)) < 0.01; break;
        case "anomaly_detected": shouldTrigger = Math.abs(currentValue - (threshold || 0)) > values.reduce((a, b) => a + Math.abs(b - currentValue), 0) / values.length * 2; break;
      }

      if (shouldTrigger) {
        triggered++;
        // Dashboard update action
        if (rule.action_type === "dashboard_update" && onDashboardUpdate) {
          onDashboardUpdate(rule.action_config.dashboard_action || "highlight");
        }
        // Webhook action
        if (rule.action_type === "webhook" && rule.action_config.webhook_url) {
          try {
            await fetch(rule.action_config.webhook_url, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                metric, value: currentValue, threshold, datasetName,
                message: (rule.action_config.message_template || "")
                  .replace("{{metric}}", metric)
                  .replace("{{value}}", currentValue.toFixed(2))
                  .replace("{{threshold}}", String(threshold)),
              }),
            });
          } catch { /* webhook may fail silently */ }
        }

        // Update trigger count
        await supabase.from("automation_actions").update({
          trigger_count: (rule.trigger_count || 0) + 1,
          last_triggered_at: new Date().toISOString(),
        }).eq("id", rule.id);
      }
    }

    setIsEvaluating(false);
    if (triggered > 0) {
      toast.success(`${triggered} automation rule(s) triggered`);
      loadRules();
    } else {
      toast.info("No rules triggered — all metrics within thresholds");
    }
  };

  const numericColumns = columns.filter(c => {
    const vals = data.slice(0, 10).map(row => row[c]);
    return vals.filter(v => !isNaN(Number(v))).length > 7;
  });

  const getActionIcon = (type: string) => {
    switch (type) {
      case "webhook": return <Webhook className="w-4 h-4" />;
      case "email_alert": return <Mail className="w-4 h-4" />;
      case "dashboard_update": return <LayoutDashboard className="w-4 h-4" />;
      case "slack_notification": return <Bell className="w-4 h-4" />;
      default: return <Zap className="w-4 h-4" />;
    }
  };

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            <CardTitle className="text-base">Cross-System Automation</CardTitle>
            <Badge variant="outline" className="text-xs">{rules.length} rules</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={evaluateRules} disabled={isEvaluating || rules.length === 0}>
              {isEvaluating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              <span className="ml-1 hidden sm:inline">Evaluate</span>
            </Button>
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  Add Rule
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Create Automation Rule</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Action Type</Label>
                    <Select value={newRule.action_type} onValueChange={v => setNewRule(p => ({ ...p, action_type: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="email_alert">Email Alert</SelectItem>
                        <SelectItem value="webhook">Webhook</SelectItem>
                        <SelectItem value="dashboard_update">Dashboard Update</SelectItem>
                        <SelectItem value="slack_notification">Slack Notification</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Metric (Column)</Label>
                    <Select value={newRule.metric} onValueChange={v => setNewRule(p => ({ ...p, metric: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select column" /></SelectTrigger>
                      <SelectContent>
                        {numericColumns.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label>Condition</Label>
                      <Select value={newRule.operator} onValueChange={v => setNewRule(p => ({ ...p, operator: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="greater_than">Greater than</SelectItem>
                          <SelectItem value="less_than">Less than</SelectItem>
                          <SelectItem value="equals">Equals</SelectItem>
                          <SelectItem value="anomaly_detected">Anomaly detected</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Threshold</Label>
                      <Input type="number" value={newRule.threshold} onChange={e => setNewRule(p => ({ ...p, threshold: Number(e.target.value) }))} />
                    </div>
                  </div>
                  {newRule.action_type === "webhook" && (
                    <div>
                      <Label>Webhook URL</Label>
                      <Input value={newRule.webhook_url} onChange={e => setNewRule(p => ({ ...p, webhook_url: e.target.value }))} placeholder="https://..." />
                    </div>
                  )}
                  {newRule.action_type === "email_alert" && (
                    <div>
                      <Label>Email Address</Label>
                      <Input value={newRule.email} onChange={e => setNewRule(p => ({ ...p, email: e.target.value }))} placeholder="alert@example.com" />
                    </div>
                  )}
                  <div>
                    <Label>Message Template</Label>
                    <Input value={newRule.message_template} onChange={e => setNewRule(p => ({ ...p, message_template: e.target.value }))} />
                    <p className="text-[10px] text-muted-foreground mt-1">Use {"{{metric}}"}, {"{{value}}"}, {"{{threshold}}"}</p>
                  </div>
                  <Button onClick={createRule} className="w-full">Create Rule</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : rules.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No automation rules yet. Create one to get started.</p>
          </div>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="space-y-2">
              {rules.map(rule => (
                <div key={rule.id} className="flex items-center gap-3 p-3 rounded-lg border border-border bg-card hover:bg-muted/50 transition-colors">
                  <div className="text-muted-foreground">{getActionIcon(rule.action_type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium truncate">
                        {rule.trigger_condition.metric} {rule.trigger_condition.operator?.replace("_", " ")} {rule.trigger_condition.threshold}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-[10px]">{rule.action_type.replace("_", " ")}</Badge>
                      {rule.trigger_count > 0 && (
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          {rule.trigger_count}x triggered
                        </span>
                      )}
                    </div>
                  </div>
                  <Switch checked={rule.is_active} onCheckedChange={v => toggleRule(rule.id, v)} />
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => deleteRule(rule.id)}>
                    <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                  </Button>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};

export default CrossSystemAutomation;
