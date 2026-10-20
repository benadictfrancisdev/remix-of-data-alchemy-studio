import { Button } from "@/components/ui/button";
import { Menu, X, LogOut, User, ArrowUpRight } from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { ConnectorHealthCheck } from "@/components/data-agent/ConnectorHealthCheck";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Activity } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { isWorkspacePath } from "@/components/workspace/navigation";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Close mobile menu on route change
  useEffect(() => { setIsMenuOpen(false); }, [location.pathname]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const getInitials = (email: string) => {
    return email.slice(0, 2).toUpperCase();
  };

  if (isWorkspacePath(location.pathname)) return null;

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-background/80"
      style={{ borderBottom: "1px solid hsl(var(--border))" }}
    >
      <div className="container mx-auto px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center">
            <Logo size="md" />
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <a href="/#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Features</a>
            <a href="/use-cases" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Solutions</a>
            <a href="/pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
            <a href="/docs" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Docs</a>
            <a href="/blog" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Resources</a>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-2">
                    <Avatar className="w-6 h-6">
                      <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                        {getInitials(user.email || "U")}
                      </AvatarFallback>
                    </Avatar>
                    <span className="max-w-[150px] truncate">{user.email}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link to="/data-agent" className="cursor-pointer">
                      <User className="w-4 h-4 mr-2" />
                      My Data
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-destructive">
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Link to="/auth" className="inline-flex items-center h-9 px-4 rounded-md text-sm font-semibold bg-secondary text-foreground border border-border hover:bg-muted">Sign in</Link>
                <Link to="/auth" className="sf-btn-silver inline-flex items-center gap-1.5 h-9 px-4 rounded-md text-sm font-semibold">Get started <ArrowUpRight className="w-3.5 h-3.5" /></Link>
              </>
            )}
          </div>

            <Button
            variant="ghost"
            size="icon"
            className="md:hidden -mr-2 min-h-11 min-w-11"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden mt-3 pb-4 pt-3 animate-fade-in border-t border-border">
            <div className="flex flex-col gap-1">
              {[
                { href: "/#features", label: "Features" },
                { href: "/use-cases", label: "Solutions" },
                { href: "/blog", label: "Resources" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="px-3 py-3 min-h-[44px] flex items-center text-sm text-foreground/90 hover:bg-secondary rounded-lg transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <Link to="/pricing" className="px-3 py-3 min-h-[44px] flex items-center text-sm text-foreground/90 hover:bg-secondary rounded-lg transition-colors">Pricing</Link>
              <Link to="/docs" className="px-3 py-3 min-h-[44px] flex items-center text-sm text-foreground/90 hover:bg-secondary rounded-lg transition-colors">Docs</Link>
                            <Link to="/data-agent" className="px-3 py-3 min-h-[44px] flex items-center text-sm text-foreground/90 hover:bg-secondary rounded-lg transition-colors">Analyze Data</Link>
              <div className="flex gap-2 pt-3 mt-2 border-t border-border items-center">
                <ThemeToggle showLabel />
                {user ? (
                  <Button variant="ghost" size="sm" className="flex-1 min-h-[44px]" onClick={handleSignOut}>Sign Out</Button>
                ) : (
                  <>
                    <Link to="/auth" className="flex-1">
                      <Button variant="outline" size="sm" className="w-full rounded-full min-h-[44px]">Sign in</Button>
                    </Link>
                    <Link to="/auth" className="flex-1">
                      <Button size="sm" className="w-full rounded-full min-h-[44px] bg-primary text-primary-foreground">Get started</Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
