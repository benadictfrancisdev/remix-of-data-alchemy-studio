import { memo } from "react";
import { Wallet, TrendingDown, Users } from "lucide-react";

const items = [
  {
    n: "01",
    icon: Wallet,
    pain: "You only learn about a cash crunch after it hits.",
    fix: "SpaceForge projects runway weeks early and ranks the receivables to chase first.",
  },
  {
    n: "02",
    icon: TrendingDown,
    pain: "Revenue dips arrive without warning, every quarter.",
    fix: "Forge Score detects drift, isolates the segment causing it, and recommends the action.",
  },
  {
    n: "03",
    icon: Users,
    pain: "Forty charts. Zero clarity on what to do tomorrow.",
    fix: "Every insight is a Problem → Impact → Action card with the rupee value attached.",
  },
];

const PainPoints = () => {
  return (
    <section className="py-28 md:py-36 relative">
      <div className="container mx-auto px-6 max-w-5xl">
        <div className="max-w-2xl mb-20">
          <p className="text-[10px] font-medium tracking-[0.24em] uppercase text-muted-foreground mb-5">
            Why it exists
          </p>
          <h2 className="text-4xl md:text-6xl font-medium text-foreground tracking-[-0.035em] leading-[1.02]">
            Most businesses learn the truth
            <br />
            <span className="italic font-light text-foreground/55">a quarter too late.</span>
          </h2>
        </div>

        <div className="border-t border-border">
          {items.map((it) => (
            <div
              key={it.n}
              className="grid md:grid-cols-12 gap-6 md:gap-10 py-10 md:py-14 border-b border-border group"
            >
              <div className="md:col-span-2 flex md:block items-center gap-4">
                <span className="text-[11px] tracking-[0.22em] text-muted-foreground/60 tabular-nums">
                  {it.n}
                </span>
                <it.icon className="w-4 h-4 text-foreground/40 mt-3 hidden md:block" />
              </div>
              <div className="md:col-span-5">
                <p className="text-xl md:text-2xl text-foreground font-medium tracking-[-0.015em] leading-snug">
                  {it.pain}
                </p>
              </div>
              <div className="md:col-span-5 md:border-l md:border-border md:pl-10">
                <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-muted-foreground mb-3">
                  SpaceForge
                </p>
                <p className="text-base text-muted-foreground leading-[1.65] font-light">
                  {it.fix}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default memo(PainPoints);
