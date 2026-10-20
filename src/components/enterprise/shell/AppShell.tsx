import { NavLink, useLocation, Outlet } from "react-router-dom";
import { ReactNode, useEffect, useState } from "react";
import {
  LayoutDashboard,
  Table2,
  Plug,
  Activity,
  Search,
  BarChart3,
  Settings as SettingsIcon,
  Command,
  Bell,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";

const NAV = [
  { to: "/app/events", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/app/events/explorer", label: "Event Explorer", icon: Table2 },
  { to: "/app/events/sources", label: "Data Sources", icon: Plug },
  { to: "/app/events/monitoring", label: "Monitoring", icon: Activity },
  { to: "/app/events/search", label: "Search", icon: Search },
  { to: "/app/events/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/app/events/settings", label: "Settings", icon: SettingsIcon },
];

interface Props {
  title?: string;
  breadcrumbs?: { label: string; to?: string }[];
  actions?: ReactNode;
  children: ReactNode;
}

export function AppShell({ title, breadcrumbs, actions, children }: Props) {
  return <div className="min-h-full flex flex-col bg-background text-foreground">
    <div className="px-4 sm:px-6 pt-5 border-b border-border">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mb-3">{breadcrumbs?.map((b,i)=><span key={i}>{i>0 && " / "}{b.to ? <NavLink to={b.to}>{b.label}</NavLink> : b.label}</span>)}</div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">{title && <h1 className="text-2xl font-semibold">{title}</h1>}{actions && <div className="flex flex-wrap gap-2">{actions}</div>}</div>
      <nav aria-label="Event tools" className="flex gap-1 overflow-x-auto pb-3">{NAV.map(item=><Button key={item.to} asChild variant="ghost" className="shrink-0"><NavLink to={item.to} end={item.end} className={({isActive})=>cn("gap-2",isActive && "bg-primary/10 text-primary")}><item.icon className="h-4 w-4" />{item.label}</NavLink></Button>)}</nav>
    </div>
    <main className="flex-1 p-4 sm:p-6 min-w-0">{children ?? <Outlet />}</main>
  </div>;
}
