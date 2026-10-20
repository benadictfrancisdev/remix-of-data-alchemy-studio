import { AppShell } from "@/components/enterprise/shell/AppShell";
import { StateView } from "@/components/enterprise/feedback/StateView";

export default function EventMonitoring() {
  return (
    <AppShell breadcrumbs={[{ label: "Event Engine", to: "/app/events" }, { label: "Monitoring" }]} title="Real-time Monitoring">
      <StateView kind="empty" title="Monitoring is planned" description="Live-stream monitoring is not implemented. You can inspect recorded activity in Event Explorer." />
    </AppShell>
  );
}
