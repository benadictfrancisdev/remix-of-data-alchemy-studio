import { Check, Minus } from "lucide-react";
import { planFeatureRows, type Plan } from "@/lib/planLimits";

/** One plan's limits as a list; shared by the Pricing page and the landing page. */
export default function PlanLimits({ plan }: { plan: Plan }) {
  return (
    <ul className="mt-8 space-y-3 border-t border-border pt-6 text-sm">
      {planFeatureRows(plan).map((row) => (
        <li key={row.name} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-2 text-muted-foreground">
            {row.included ? <Check className="h-4 w-4 text-foreground" aria-hidden="true" /> : <Minus className="h-4 w-4" aria-hidden="true" />}
            {row.label}
          </span>
          <span className={`tabular-nums ${row.included ? "font-medium text-foreground" : "text-muted-foreground"}`}>{row.value}</span>
        </li>
      ))}
    </ul>
  );
}
