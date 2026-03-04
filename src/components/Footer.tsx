import { Database, Github, Linkedin, Heart, Instagram, HelpCircle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import DonateModal from "./DonateModal";
import { useTheme } from "@/hooks/useTheme";

const Footer = () => {
  const [donateOpen, setDonateOpen] = useState(false);
  const { theme } = useTheme();
  const isLight = theme === "light";

  return (
    <footer
      className="py-16"
      style={{
        borderTop: `1px solid hsl(var(--glass-nav-border))`,
        background: isLight ? "rgba(248,250,252,0.8)" : "rgba(2,4,8,0.5)",
      }}
    >
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          <div className="md:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, #1a6ff4, #6c3de8)",
                  boxShadow: isLight ? "none" : "0 0 15px rgba(26,111,244,0.3)",
                }}
              >
                <Database className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-primary">SpaceForge</span>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Transform your raw data into actionable insights with AI-powered analytics.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-foreground">Product</h4>
            <ul className="space-y-3">
              <li><a href="#features" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Features</a></li>
              <li><a href="#pricing" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Pricing</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Integrations</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">API</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-foreground">Resources</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Documentation</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Blog</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Tutorials</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Support</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-foreground">Company</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">About</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Careers</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Privacy</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Terms</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200 flex items-center gap-1.5"><HelpCircle className="w-3.5 h-3.5" />Help</a></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-8" style={{ borderTop: `1px solid hsl(var(--glass-nav-border))` }}>
          <p className="text-sm text-muted-foreground mb-4 md:mb-0">© 2024 SpaceForge. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Button
              variant="glow"
              size="sm"
              className="gap-2"
              onClick={() => setDonateOpen(true)}
            >
              <Heart className="w-4 h-4" />
              Support Us
            </Button>
            <a href="https://www.instagram.com/_alpha.iox.1?igsh=MTY2aHNkamdmZXRmbg==" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-200">
              <Instagram className="w-5 h-5" />
            </a>
            <a href="https://github.com/benadictfrancisdev" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-200">
              <Github className="w-5 h-5" />
            </a>
            <a href="https://www.linkedin.com/in/benadict-francis-david-5959a7313" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-200">
              <Linkedin className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>

      <DonateModal open={donateOpen} onOpenChange={setDonateOpen} />
    </footer>
  );
};

export default Footer;