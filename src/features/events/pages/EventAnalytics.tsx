import { AppShell } from "@/components/enterprise/shell/AppShell";
import { StateView } from "@/components/enterprise/feedback/StateView";

export default function EventAnalytics() {
  return (
    <AppShell breadcrumbs={[{ label: "Event Engine", to: "/app/events" }, { label: "Analytics" }]} title="Event Analytics">
      <StateView kind="empty" title="Advanced event analytics are planned" description="Current counts are available on the Event Dashboard. Detailed latency and trend analysis is not implemented." />
    </AppShell>
  );
}
