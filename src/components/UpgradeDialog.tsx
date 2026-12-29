import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { AI_USED_EVENT, LIMIT_EVENT, LIMIT_LABEL, clearPlanUsage, fetchFreePlan, fetchPlanUsage, limitMessage, type LimitHit } from "@/lib/planLimits";

/** Shown whenever the server refuses something because a plan limit was reached. */
export default function UpgradeDialog() {
  const [hit, setHit] = useState<LimitHit | null>(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const open = (e: Event) => setHit((e as CustomEvent<LimitHit>).detail);
    window.addEventListener(LIMIT_EVENT, open);
    return () => window.removeEventListener(LIMIT_EVENT, open);
  }, []);
  // After any AI request, reload the plan and credits wherever they are shown.
  const queryClient = useQueryClient();
  useEffect(() => {
    const refresh = () => void queryClient.invalidateQueries({ queryKey: ["plan-usage"] });
    window.addEventListener(AI_USED_EVENT, refresh);
    return () => window.removeEventListener(AI_USED_EVENT, refresh);
  }, [queryClient]);
  // Keep the account's plan at hand for screen-side checks; the server decides either way.
  useEffect(() => { clearPlanUsage(); if (user) fetchPlanUsage().catch(() => {}); else fetchFreePlan().catch(() => {}); }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Dialog open={!!hit} onOpenChange={open => !open && setHit(null)}>
      <DialogContent>
        {hit && <>
          <DialogHeader>
            <DialogTitle>{LIMIT_LABEL[hit.limit]} limit reached</DialogTitle>
            <DialogDescription>{limitMessage(hit)}</DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">Pro includes 50 datasets, 100,000 rows per dataset, 500 AI credits a month, unlimited dashboards, 25 share links and PDF export.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setHit(null)}>Not now</Button>
            <Button onClick={() => { setHit(null); navigate("/pricing"); }}>Upgrade to Pro <ArrowRight className="h-4 w-4" /></Button>
          </DialogFooter>
        </>}
      </DialogContent>
    </Dialog>
  );
}
