import { Zap, AlertTriangle, ShieldCheck } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { creditMeter, fetchPlanUsage } from "@/lib/planLimits";

/** AI credits used this month, from the server's plan record; reloads after every AI request. */
const CreditMeter = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading, isError } = useQuery({ queryKey: ["plan-usage", user?.id], queryFn: fetchPlanUsage, enabled: Boolean(user), retry: false, staleTime: 5 * 60 * 1000 });
  const meter = data ? creditMeter(data) : null;

  if (meter?.unlimited) {
    return (
      <div className="p-3 rounded-lg border border-primary/30 bg-primary/5 space-y-1">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <span className="text-xs font-semibold text-primary">Admin Access</span>
        </div>
        <p className="text-[10px] text-muted-foreground">Unlimited AI credits &bull; All features unlocked</p>
      </div>
    );
  }

  return (
    <div className="p-3 rounded-lg border border-border/50 bg-secondary/30 space-y-2" data-testid="credit-meter">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-[hsl(var(--primary))]" />
          <span className="text-xs font-semibold text-foreground">AI Credits</span>
        </div>
        {data && <span className="text-[10px] text-muted-foreground capitalize">{data.plan.id} plan</span>}
      </div>
      {meter ? (
        <>
          <Progress value={meter.pct} className="h-2" />
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-muted-foreground">{meter.used} used / {meter.remaining} remaining</span>
            <span className={meter.low ? "text-destructive font-medium" : "text-muted-foreground"}>{meter.pct}%</span>
          </div>
          {meter.low && (
            <div className="flex items-center gap-1.5 text-[10px] text-destructive">
              <AlertTriangle className="w-3 h-3" />
              <span>Credits running low!</span>
              <Button variant="link" size="sm" className="h-auto p-0 text-[10px] text-primary" onClick={() => navigate("/pricing")}>
                Upgrade
              </Button>
            </div>
          )}
        </>
      ) : (
        <p className="text-[10px] text-muted-foreground">
          {!user ? "Sign in to use AI credits." : isLoading ? "Loading your credits…" : isError ? "Your credits could not be loaded." : ""}
        </p>
      )}
    </div>
  );
};

export default CreditMeter;
