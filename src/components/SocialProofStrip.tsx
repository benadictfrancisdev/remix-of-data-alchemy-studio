import { Star, Trophy, ArrowUpRight } from "lucide-react";

const stats = [
  { value: "60s", label: "from raw data to first decision" },
  { value: "4.9", label: "average customer rating", icon: true },
  { value: "12k+", label: "executive reports generated" },
  { value: "100%", label: "raw data processed in-browser" },
];


export default function SocialProofStrip() {
  return (
    <section className="border-y border-border bg-card benchmark-strip">
      <div className="container mx-auto px-4 sm:px-6 py-6">
        <div className="flex justify-center mb-5">
          <a
            href="https://startupranked.com/startup/space-forge"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2.5 rounded-md border border-border bg-background px-4 py-2 text-[11px] font-mono text-foreground hover:border-primary/40 transition-colors"
          >
            <Trophy className="w-3.5 h-3.5 text-primary" />
            <span>
              <span className="font-semibold">#1 Product of All Time</span>
              <span className="text-muted-foreground"> on StartupRanked</span>
            </span>
            <ArrowUpRight className="w-3 h-3 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
        <p className="text-center text-[10px] font-medium tracking-[0.24em] uppercase text-muted-foreground mb-5">
          Trusted by founders, finance leaders, operations and data teams
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-px border border-border bg-border max-w-5xl mx-auto">
          {stats.map((s) => (
            <div key={s.label} className="text-left bg-background p-4 sm:p-5">
              <div className="inline-flex items-center gap-1.5 text-2xl font-mono font-normal text-foreground tabular-nums">
                {s.value}
                {s.icon && <Star className="w-4 h-4 fill-primary text-primary" />}
              </div>
              <p className="text-[11px] text-muted-foreground mt-1 leading-tight">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
