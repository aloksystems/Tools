import ProtectedRoute from "@/components/auth/ProtectedRoute";
import WorkspaceShell from "@/components/layout/WorkspaceShell";
import TaskList from "@/components/todo/TaskList";

export default function NotesPage() {
  return (
    <ProtectedRoute>
      <WorkspaceShell
        defaultTab="prompts"
        taskContent={<TaskList initialView="inbox" initialProject={null} />}
      />
    </ProtectedRoute>
  );
}
