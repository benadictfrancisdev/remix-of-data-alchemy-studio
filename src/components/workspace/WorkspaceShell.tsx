import { ReactNode, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, ArrowUpRight, LogOut, PanelLeftClose, PanelLeftOpen, CreditCard, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import Logo from "@/components/Logo";
import { useAuth } from "@/hooks/useAuth";
import { WORKSPACE_NAV, ADMIN_NAV, activeWorkspaceDestination } from "./navigation";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { cn } from "@/lib/utils";

// The sidebar shows only the primary destinations; Help and Plans links stay in code but hidden.
const SHOW_SIDEBAR_EXTRAS = false;
const COLLAPSE_KEY = "spaceforge-sidebar-collapsed";

export default function WorkspaceShell({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation();
  const { user, signOut } = useAuth();
  const { isAdmin } = useIsAdmin();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => { try { return localStorage.getItem(COLLAPSE_KEY) === "1"; } catch { return false; } });
  // Workspace scope shares the application's dark token set, including portal controls.
  useEffect(() => {
    document.documentElement.classList.add("sf-dark-workspace");
    return () => document.documentElement.classList.remove("sf-dark-workspace");
  }, []);
  const toggle = () => setCollapsed(c => { try { localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1"); } catch { /* storage unavailable */ } return !c; });
  const params = new URLSearchParams(search);
  const active = activeWorkspaceDestination(pathname, params.get("tab"));
  const destination = (to: string) => params.get("demo") === "true" && to.startsWith("/data-agent") ? `${to}&demo=true` : to;
  const links = (mini = false) => WORKSPACE_NAV.map(item => (
    <Button key={item.label} asChild variant="ghost" title={item.label} className={cn("w-full h-10 text-sm font-medium", mini ? "justify-center px-0" : "justify-start gap-2.5", active === item.label ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground")}>
      <Link to={destination(item.to)} aria-current={active === item.label ? "page" : undefined} aria-label={mini ? item.label : undefined} onClick={() => setOpen(false)}><item.icon className="h-4 w-4 shrink-0" />{!mini && <span>{item.label}</span>}</Link>
    </Button>
  )).concat(isAdmin ? [
    <p key="admin-label" className={cn("pt-4 pb-1 text-xs uppercase text-muted-foreground", mini ? "text-center" : "px-3")}>Admin</p>,
    ...ADMIN_NAV.map(item => {
      const here = pathname === item.to.split("?")[0] && (!item.to.includes("tab=") || params.get("tab") === new URLSearchParams(item.to.split("?")[1]).get("tab")) || (!item.to.includes("?") && pathname.startsWith(`${item.to}/`));
      return (
        <Button key={item.label} asChild variant="ghost" title={item.label} className={cn("w-full h-10 text-sm font-medium", mini ? "justify-center px-0" : "justify-start gap-2.5", here ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground")}>
          <Link to={item.to} aria-current={here ? "page" : undefined} aria-label={mini ? item.label : undefined} onClick={() => setOpen(false)}><item.icon className="h-4 w-4 shrink-0" />{!mini && <span>{item.label}</span>}</Link>
        </Button>
      );
    }),
  ] : []);
  return (
    <div className="sf-workspace-shell h-dvh flex bg-background text-foreground overflow-hidden">
      <aside className={cn("hidden lg:flex shrink-0 flex-col border-r border-border bg-sidebar transition-[width] duration-200", collapsed ? "w-16" : "w-60")}>
        <div className={cn("h-14 flex items-center border-b border-border", collapsed ? "justify-center" : "px-4 justify-between")}>
          {!collapsed && <Link to="/overview"><Logo size="sm" /></Link>}
          <Button variant="ghost" size="icon" onClick={toggle} aria-label={collapsed ? "Expand navigation" : "Collapse navigation"} aria-expanded={!collapsed}>
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </Button>
        </div>
        <nav aria-label="Workspace" className="p-3 space-y-1 flex-1 overflow-y-auto">{links(collapsed)}</nav>
        {SHOW_SIDEBAR_EXTRAS && <div className="p-2 border-t border-border space-y-0.5">
          <Button asChild variant="ghost" title="Help & documentation" className={cn("w-full text-muted-foreground", collapsed ? "justify-center px-0" : "justify-start gap-2.5")}><Link to="/docs" aria-label={collapsed ? "Help & documentation" : undefined}><BookOpen className="h-4 w-4" />{!collapsed && <>Help <ArrowUpRight className="h-3.5 w-3.5 ml-auto" /></>}</Link></Button>
          <Button asChild variant="ghost" title="Plans & credits" className={cn("w-full text-muted-foreground", collapsed ? "justify-center px-0" : "justify-start gap-2.5")}><Link to="/pricing" aria-label={collapsed ? "Plans & credits" : undefined}><CreditCard className="h-4 w-4" />{!collapsed && "Plans & credits"}</Link></Button>
        </div>}
      </aside>
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 shrink-0 flex items-center gap-3 px-4 sm:px-6 border-b border-border bg-card">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild><Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open workspace navigation"><Menu className="h-5 w-5" /></Button></SheetTrigger>
            <SheetContent side="left" className="w-[min(20rem,90vw)]"><SheetHeader><SheetTitle>SpaceForge workspace</SheetTitle></SheetHeader><nav aria-label="Mobile workspace" className="mt-6 space-y-1">{links()}{SHOW_SIDEBAR_EXTRAS && <><Button asChild variant="ghost" className="w-full justify-start"><Link to="/pricing" onClick={() => setOpen(false)}>Plans & credits</Link></Button><Button asChild variant="ghost" className="w-full justify-start"><Link to="/docs" onClick={() => setOpen(false)}>Help & documentation</Link></Button></>}</nav></SheetContent>
          </Sheet>
          <Link to="/overview" className="lg:hidden min-w-0"><Logo size="sm" /></Link>
          <span className="hidden lg:block text-xs font-mono uppercase text-muted-foreground">{active ?? "Workspace"}</span>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            {user ? <Button variant="ghost" size="icon" aria-label="Sign out" onClick={() => void signOut()}><LogOut className="h-4 w-4" /></Button> : <Button asChild size="sm" variant="outline"><Link to="/auth">Sign in</Link></Button>}
          </div>
        </header>
        <div className="workspace-content flex-1 min-h-0 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
