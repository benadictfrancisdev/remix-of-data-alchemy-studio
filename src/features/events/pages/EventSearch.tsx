import { AppShell } from "@/components/enterprise/shell/AppShell";
import { StateView } from "@/components/enterprise/feedback/StateView";

export default function EventSearch() {
  return (
    <AppShell breadcrumbs={[{ label: "Event Engine", to: "/app/events" }, { label: "Search" }]} title="Event Search">
      <StateView kind="empty" title="Advanced search is planned" description="Use the search and filters in Event Explorer to inspect recorded events." />
    </AppShell>
  );
}
