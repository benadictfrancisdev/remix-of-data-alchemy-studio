import { useState } from "react";
import { Link } from "react-router-dom";
import DonateModal from "./DonateModal";
import Logo from "./Logo";
import { Linkedin, Instagram, Github, Trophy, Crown, Star } from "lucide-react";
import startupRankedBadge from "@/assets/startupranked-badge.png";
import achievementLastWeek from "@/assets/achievement-last-week-winner.png";
import achievementTopProducts from "@/assets/achievement-top-products.png";
import achievementTopLaunches from "@/assets/achievement-top-launches.png";

const Footer = () => {
  const [donateOpen, setDonateOpen] = useState(false);

  const solutions = [
    { label: "Founders & CEOs", href: "/pricing" },
    { label: "Enterprises", href: "/pricing" },
    { label: "Data Teams", href: "/data-agent" },
    { label: "Business Analysts", href: "/data-agent" },
  ];

  const resources = [
    { label: "Documentation", href: "/docs" },
    { label: "Blog", href: "/about" },
    { label: "Tutorials", href: "/docs" },
    { label: "Support", href: "mailto:hello@spaceforge.in", external: true },
  ];

  const company = [
    { label: "About Us", href: "/about" },
    { label: "Careers", href: "/about" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
  ];

  const renderFooterLink = ({ label, href, external }: { label: string; href: string; external?: boolean }) => {
    const className = "text-sm text-muted-foreground hover:text-primary transition-colors";

    if (external) {
      return (
        <a href={href} className={className} rel="noopener noreferrer">
          {label}
        </a>
      );
    }

    return (
      <Link to={href} className={className}>
        {label}
      </Link>
    );
  };

  return (
    <footer className="relative z-10 py-16 border-t border-border bg-card/95 backdrop-blur-xl">
      <div className="container mx-auto px-6">
        {/* Achievements Showcase */}
        <div className="mb-14">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-400/20 to-amber-500/10 border border-yellow-400/30 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground">Our Achievements</h3>
                <p className="text-xs text-muted-foreground">Recognized by the global startup community</p>
              </div>
            </div>
            <a
              href="https://startupranked.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-yellow-500/15 to-amber-500/10 border border-yellow-400/40 hover:border-yellow-400/70 transition-colors"
            >
              <Crown className="w-4 h-4 text-yellow-400" />
              <span className="text-sm font-bold text-foreground">All-Time #1 on StartupRanked</span>
            </a>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { src: achievementLastWeek, title: "Last Week's Winner", subtitle: "#1 · 45 upvotes (Apr 20–26)", icon: Crown, accent: "from-yellow-400/20 to-amber-500/5 border-yellow-400/30" },
              { src: achievementTopProducts, title: "Top Products", subtitle: "#1 Most upvoted of all time", icon: Star, accent: "from-violet-400/20 to-indigo-500/5 border-violet-400/30" },
              { src: achievementTopLaunches, title: "Top Launches", subtitle: "#1 Most upvoted launch ever", icon: Trophy, accent: "from-cyan-400/20 to-blue-500/5 border-cyan-400/30" },
            ].map((a) => (
              <div
                key={a.title}
                className={`relative rounded-2xl border bg-gradient-to-br ${a.accent} p-3 backdrop-blur-sm hover:scale-[1.01] transition-transform`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <a.icon className="w-4 h-4 text-yellow-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-foreground">{a.title}</span>
                </div>
                <img
                  src={a.src}
                  alt={`SpaceForge ${a.title} on StartupRanked`}
                  className="w-full h-auto rounded-lg border border-border/50"
                  loading="lazy"
                />
                <p className="text-xs text-muted-foreground mt-2">{a.subtitle}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-5 gap-12 mb-12">
          <div className="md:col-span-1">
            <Logo size="md" className="mb-4" />
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              AI Decision Intelligence Engine. SpaceForge turns data into decisions instantly.
            </p>
            <div className="flex items-center gap-2">
              <a href="https://www.linkedin.com/in/benadict-francis-david-5959a7313" target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="https://www.instagram.com/space_forge.in?igsh=MTY2aHNkamdmZXRmbg==" target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-pink-500 hover:bg-pink-500/10 transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="https://github.com/benadictfrancisdev/Semgenius/tree/main" target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-foreground/10 transition-colors">
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-widest uppercase text-foreground mb-4">Solutions</h4>
            <ul className="space-y-3">
              {solutions.map((solution) => (
                <li key={solution.label}>
                  {renderFooterLink(solution)}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-widest uppercase text-foreground mb-4">Resources</h4>
            <ul className="space-y-3">
              {resources.map((resource) => (
                <li key={resource.label}>
                  {renderFooterLink(resource)}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-widest uppercase text-foreground mb-4">How It Works</h4>
            <ul className="space-y-3">
              {["Upload Data", "AI Analysis", "Get Decisions", "Take Action", "Generate Reports"].map((step) => (
                <li key={step}><span className="text-sm text-muted-foreground">{step}</span></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-widest uppercase text-foreground mb-4">Company</h4>
            <ul className="space-y-3">
              {company.map((c) => (
                <li key={c.label}>
                  <Link to={c.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">{c.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-border gap-4">
          <p className="text-sm text-muted-foreground">© SpaceForge AI 2026. All Rights Reserved.</p>
          <div className="flex items-center gap-4">
            <a href="https://startupranked.com" target="_blank" rel="noopener noreferrer" className="relative inline-block">
              <img src={startupRankedBadge} alt="SpaceForge - All-Time #1 on StartupRanked" className="h-10 w-auto" />
              <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full bg-yellow-400 text-[10px] font-extrabold text-black shadow">#1</span>
            </a>
            <a href="https://www.producthunt.com/products/space-forge?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-space-forge" target="_blank" rel="noopener noreferrer">
              <img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1107965&theme=light&t=1775116625511" alt="Space Forge - AI that turns data into instant decisions | Product Hunt" width="250" height="54" className="h-10 w-auto" />
            </a>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <Link to="/privacy" className="hover:text-primary transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-primary transition-colors">Terms</Link>
            <Link to="/docs" className="hover:text-primary transition-colors">Docs</Link>
          </div>
        </div>
      </div>
      <DonateModal open={donateOpen} onOpenChange={setDonateOpen} />
    </footer>
  );
};

export default Footer;
