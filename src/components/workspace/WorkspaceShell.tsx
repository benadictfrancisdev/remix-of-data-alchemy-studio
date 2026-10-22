import { ReactNode, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, ArrowUpRight, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";
import { WORKSPACE_NAV, activeWorkspaceDestination } from "./navigation";
import { cn } from "@/lib/utils";

export default function WorkspaceShell({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const params = new URLSearchParams(search);
  const active = activeWorkspaceDestination(pathname, params.get("tab"));
  const destination = (to: string) => params.get("demo") === "true" && to.startsWith("/data-agent") ? `${to}&demo=true` : to;
  const links = (compact = false) => WORKSPACE_NAV.map(item => (
    <Button key={item.label} asChild variant="ghost" title={item.label} className={cn("justify-start gap-2.5 h-10 text-sm font-medium", active === item.label && "bg-primary/10 text-primary", compact ? "w-full" : "w-full")}>
      <Link to={destination(item.to)} aria-current={active === item.label ? "page" : undefined} onClick={() => setOpen(false)}><item.icon className="h-4 w-4 shrink-0" /><span>{item.label}</span></Link>
    </Button>
  ));
  return (
    <div className="sf-workspace-shell h-dvh flex bg-background text-foreground overflow-hidden">
      <aside className="hidden xl:flex w-56 shrink-0 flex-col border-r border-border bg-card">
        <Link to="/overview" className="h-16 flex items-center px-5 border-b border-border"><Logo size="sm" /></Link>
        <nav aria-label="Workspace" className="p-3 space-y-1 flex-1 overflow-y-auto">{links()}</nav>
        <div className="p-4 border-t border-border flex flex-col gap-2">
          <Button asChild variant="ghost" className="justify-start text-muted-foreground"><Link to="/docs">Help & documentation <ArrowUpRight className="h-3.5 w-3.5" /></Link></Button>
          <Button asChild variant="ghost" className="justify-start text-muted-foreground"><Link to="/pricing">Plans & credits</Link></Button>
        </div>
      </aside>
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 shrink-0 flex items-center gap-3 px-4 sm:px-6 border-b border-border bg-card">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild><Button variant="ghost" size="icon" className="xl:hidden" aria-label="Open workspace navigation"><Menu className="h-5 w-5" /></Button></SheetTrigger>
            <SheetContent side="left" className="w-[min(20rem,90vw)]"><SheetHeader><SheetTitle>SpaceForge workspace</SheetTitle></SheetHeader><nav aria-label="Mobile workspace" className="mt-6 space-y-1">{links(true)}<Button asChild variant="ghost" className="w-full justify-start"><Link to="/pricing" onClick={() => setOpen(false)}>Plans & credits</Link></Button><Button asChild variant="ghost" className="w-full justify-start"><Link to="/docs" onClick={() => setOpen(false)}>Help & documentation</Link></Button></nav></SheetContent>
          </Sheet>
          <Link to="/overview" className="xl:hidden min-w-0"><Logo size="sm" /></Link>
          <span className="hidden xl:block text-sm text-muted-foreground">{active ?? "Workspace"}</span>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <ThemeToggle />
            {user ? <Button variant="ghost" size="icon" aria-label="Sign out" onClick={() => void signOut()}><LogOut className="h-4 w-4" /></Button> : <Button asChild size="sm" variant="outline"><Link to="/auth">Sign in</Link></Button>}
          </div>
        </header>
        <div className="workspace-content flex-1 min-h-0 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}