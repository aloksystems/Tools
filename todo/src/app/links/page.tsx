import ProtectedRoute from "@/components/auth/ProtectedRoute";
import WorkspaceShell from "@/components/layout/WorkspaceShell";
import TaskList from "@/components/todo/TaskList";

export default function LinksPage() {
  return (
    <ProtectedRoute>
      <WorkspaceShell
        defaultTab="links"
        taskContent={<TaskList initialView="inbox" initialProject={null} />}
      />
    </ProtectedRoute>
  );
}
