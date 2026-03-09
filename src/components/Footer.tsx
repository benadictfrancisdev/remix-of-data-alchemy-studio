import { useState } from "react";
import DonateModal from "./DonateModal";
import Logo from "./Logo";

const Footer = () => {
  const [donateOpen, setDonateOpen] = useState(false);

  return (
    <footer className="py-16 border-t border-border bg-background">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-5 gap-12 mb-12">
          <div className="md:col-span-1">
            <Logo size="md" className="mb-4" />
            <p className="text-sm text-muted-foreground leading-relaxed">
              AI-powered data analytics platform. Transform raw data into actionable insights, instantly.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-widest uppercase text-foreground mb-4">Solutions</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Small Business</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Enterprises</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Data Teams</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Analysts</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-widest uppercase text-foreground mb-4">Resources</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Documentation</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Blog</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Tutorials</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Support</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-widest uppercase text-foreground mb-4">Workflow</h4>
            <ul className="space-y-3">
              <li><span className="text-sm text-muted-foreground">🎯 Define Problem</span></li>
              <li><span className="text-sm text-muted-foreground">🗂️ Collect Data</span></li>
              <li><span className="text-sm text-muted-foreground">🧹 Clean Data</span></li>
              <li><span className="text-sm text-muted-foreground">🔍 Explore (EDA)</span></li>
              <li><span className="text-sm text-muted-foreground">📐 Analyze</span></li>
              <li><span className="text-sm text-muted-foreground">🤖 Model</span></li>
              <li><span className="text-sm text-muted-foreground">📊 Visualize</span></li>
              <li><span className="text-sm text-muted-foreground">📝 Report</span></li>
              <li><span className="text-sm text-muted-foreground">🔁 Monitor</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-widest uppercase text-foreground mb-4">Company</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">About Us</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Careers</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Privacy</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Terms</a></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-border">
          <p className="text-sm text-muted-foreground mb-4 md:mb-0">©SpaceForge AI 2026. All Rights Reserved.</p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Follow us on</span>
            {["𝕏", "in", "f"].map((icon) => (
              <a key={icon} href="#" className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
                {icon}
              </a>
            ))}
          </div>
        </div>
      </div>
      <DonateModal open={donateOpen} onOpenChange={setDonateOpen} />
    </footer>
  );
};

export default Footer;
