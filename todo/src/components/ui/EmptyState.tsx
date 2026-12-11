import { ClipboardList } from "lucide-react";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export default function EmptyState({
  icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-14 h-14 rounded-xl bg-(--surface-3) flex items-center justify-center mb-4">
        {icon || <ClipboardList className="w-7 h-7 text-(--text-3)" />}
      </div>
      <h3 className="text-base font-medium text-(--text) mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-(--text-2) max-w-xs leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
