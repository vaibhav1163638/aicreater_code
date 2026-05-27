import { DashboardShell } from "@/components/dashboard-shell";
import { AssessmentView } from "@/components/assessment-view";

export default async function AssignmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <DashboardShell title="Create New">
      <AssessmentView assignmentId={id} />
    </DashboardShell>
  );
}
