'use client';

import { TaskWithRelations } from '@/app/actions/tasks';

type TaskCardProps = {
  task: TaskWithRelations;
  onClick?: () => void;
  currentUserName?: string;
  onClaim?: (taskId: number) => void;
};

// Helper to check if task is overdue (past due date and not done)
function isOverdue(task: TaskWithRelations): boolean {
  if (task.status === 'done' || !task.dueDate) {
    return false;
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDate = new Date(task.dueDate);
  dueDate.setHours(0, 0, 0, 0);
  return dueDate < today;
}

// Format due date for display
function formatDueDate(dateString: string): string {
  const date = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const dueDate = new Date(dateString);
  dueDate.setHours(0, 0, 0, 0);

  if (dueDate.getTime() === today.getTime()) {
    return 'Today';
  }
  if (dueDate.getTime() === tomorrow.getTime()) {
    return 'Tomorrow';
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
}

export default function TaskCard({ task, onClick, currentUserName, onClaim }: TaskCardProps) {
  const overdue = isOverdue(task);
  const isUnassigned = !task.assignee;

  const handleClaim = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering onClick (edit modal)
    if (onClaim) {
      onClaim(task.id);
    }
  };

  return (
    <div
      onClick={onClick}
      className={`bg-white dark:bg-zinc-700 rounded-lg border p-3 shadow-sm cursor-pointer transition-all hover:shadow-md ${
        overdue ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/30' : 'border-zinc-200 dark:border-zinc-600'
      }`}
    >
      {/* Title */}
      <h3 className="font-medium text-zinc-900 dark:text-zinc-100 text-sm mb-2 line-clamp-2">
        {task.title}
      </h3>

      {/* Category badge */}
      <div className="flex items-center gap-2 mb-2">
        <span
          className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
          style={{
            backgroundColor: `${task.category.color}20`,
            color: task.category.color,
          }}
        >
          {task.category.name}
        </span>
      </div>

      {/* Footer: Assignee/Claim and Due Date */}
      <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        {isUnassigned && onClaim ? (
          <button
            onClick={handleClaim}
            className="px-2 py-1 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800/50 rounded font-medium transition-colors"
          >
            Claim
          </button>
        ) : (
          <span>{task.assignee?.name || currentUserName || 'Unassigned'}</span>
        )}
        {task.dueDate && (
          <span className={overdue ? 'text-red-600 dark:text-red-400 font-medium' : ''}>
            {formatDueDate(task.dueDate)}
          </span>
        )}
      </div>
    </div>
  );
}
