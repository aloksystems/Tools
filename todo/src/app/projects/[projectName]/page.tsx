import TaskPage from "@/components/todo/TaskPage";

export default async function ProjectPage({ params }: { params: Promise<{ projectName: string }> }) {
  const { projectName } = await params;
  return <TaskPage view="inbox" projectName={projectName} />;
}
