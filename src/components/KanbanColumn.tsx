'use client';

import { useDroppable } from '@dnd-kit/core';
import { TaskWithRelations } from '@/app/actions/tasks';
import DraggableTaskCard from './DraggableTaskCard';

type KanbanColumnProps = {
  title: string;
  status: 'todo' | 'in_progress' | 'done';
  tasks: TaskWithRelations[];
  onTaskClick?: (task: TaskWithRelations) => void;
  currentUserName?: string;
  onClaim?: (taskId: number) => void;
};

// Status colors for column headers
const statusColors: Record<string, { bg: string; text: string; border: string }> = {
  todo: { bg: 'bg-zinc-100', text: 'text-zinc-700', border: 'border-zinc-300' },
  in_progress: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-300' },
  done: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' },
};

// Empty state messages for each column
const emptyMessages: Record<string, { title: string; subtitle: string }> = {
  todo: { title: 'No tasks to do!', subtitle: 'Add a task or drag one here' },
  in_progress: { title: 'Nothing in progress', subtitle: 'Drag a task here to start working' },
  done: { title: 'No completed tasks', subtitle: 'Finished tasks will appear here' },
};

export default function KanbanColumn({ title, status, tasks, onTaskClick, currentUserName, onClaim }: KanbanColumnProps) {
  const colors = statusColors[status] || statusColors.todo;

  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  return (
    <div className="flex flex-col bg-zinc-100 rounded-lg min-h-[400px] md:min-h-[500px]">
      {/* Column header */}
      <div className={`px-4 py-3 rounded-t-lg border-b-2 ${colors.bg} ${colors.border}`}>
        <div className="flex items-center justify-between">
          <h3 className={`font-semibold ${colors.text}`}>{title}</h3>
          <span className={`text-sm ${colors.text} bg-white/50 px-2 py-0.5 rounded-full`}>
            {tasks.length}
          </span>
        </div>
      </div>

      {/* Column content - scrollable and droppable */}
      <div
        ref={setNodeRef}
        className={`flex-1 p-3 overflow-y-auto space-y-3 transition-colors ${
          isOver ? 'bg-zinc-200' : ''
        }`}
      >
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <p className="text-zinc-500 font-medium">{emptyMessages[status]?.title}</p>
            <p className="text-zinc-400 text-sm mt-1">{emptyMessages[status]?.subtitle}</p>
          </div>
        ) : (
          tasks.map((task) => (
            <DraggableTaskCard
              key={task.id}
              task={task}
              onClick={() => onTaskClick?.(task)}
              currentUserName={currentUserName}
              onClaim={onClaim}
            />
          ))
        )}
      </div>
    </div>
  );
}
