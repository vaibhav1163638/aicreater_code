import { AssignmentForm } from "@/components/assignment-form";
import { DashboardShell } from "@/components/dashboard-shell";

export default function NewAssignmentPage() {
  return (
    <DashboardShell title="Assignment">
      <AssignmentForm />
    </DashboardShell>
  );
}
