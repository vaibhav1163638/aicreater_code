import { DashboardShell } from "@/components/dashboard-shell";
import { AssignmentsScreen } from "@/components/assignments-screen";

export default function AssignmentsPage() {
  return (
    <DashboardShell title="Assignment">
      <AssignmentsScreen />
    </DashboardShell>
  );
}
