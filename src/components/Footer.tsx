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
            <a href="https://startupranked.com" target="_blank" rel="noopener noreferrer">
              <img src={startupRankedBadge} alt="SpaceForge - No.3 Product of the Week on StartupRanked" className="h-10 w-auto" />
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
