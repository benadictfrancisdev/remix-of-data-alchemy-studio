import { useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { dataNavGroups } from "@/components/workspace/dataNavigation";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { cn } from "@/lib/utils";
interface Props { activeTab: string; onTabChange: (tab: string) => void; hasData: boolean }
export default function MobileBottomNav({activeTab,onTabChange,hasData}: Props) {
 const [open,setOpen]=useState(false);
 const { isAdmin } = useIsAdmin();
 const DATA_NAV_GROUPS = dataNavGroups(isAdmin);
 const all=DATA_NAV_GROUPS.flatMap(g=>g.items);
 const primary=all.filter(i=>["upload","preview","chat"].includes(i.value));
 return <nav aria-label="Data tools" className="md:hidden shrink-0 border-t border-border bg-card pb-safe">
  <div className="flex h-14 items-center gap-1 px-2">
   {primary.map(i=><Button key={i.value} variant="ghost" className={cn("flex-1 min-w-0 px-1 flex-col gap-1 h-12 text-xs",activeTab===i.value&&"text-primary bg-primary/10")} disabled={Boolean('requiresData' in i && i.requiresData && !hasData)} onClick={()=>onTabChange(i.value)} aria-current={activeTab===i.value ? "page" : undefined}><i.icon className="h-4 w-4" />{i.value === "chat" ? "Ask" : i.label}</Button>)}
   <Sheet open={open} onOpenChange={setOpen}><SheetTrigger asChild><Button variant="ghost" className="flex-1 min-w-0 px-1 flex-col gap-1 h-12 text-xs"><MoreHorizontal className="h-4 w-4" />Tools</Button></SheetTrigger><SheetContent aria-describedby={undefined} side="bottom" className="max-h-[80dvh] overflow-y-auto"><SheetHeader><SheetTitle>All data tools</SheetTitle></SheetHeader>{DATA_NAV_GROUPS.map(g=><section key={g.label} className="mt-4"><h3 className="text-xs text-muted-foreground mb-2">{g.label}</h3><div className="grid grid-cols-2 gap-1">{g.items.map(i=><Button key={i.value} variant="ghost" className="h-auto min-h-11 justify-start whitespace-normal text-left text-xs" disabled={Boolean('requiresData' in i && i.requiresData && !hasData)} onClick={()=>{onTabChange(i.value);setOpen(false)}}><i.icon className="h-4 w-4 shrink-0" />{i.value === "chat" ? "Ask" : i.label}</Button>)}</div></section>)}</SheetContent></Sheet>
  </div>
 </nav>;
}
