'use client';

import { TaskWithRelations } from '@/app/actions/tasks';
import KanbanColumn from './KanbanColumn';

type KanbanBoardProps = {
  tasks: TaskWithRelations[];
  onTaskClick?: (task: TaskWithRelations) => void;
};

export default function KanbanBoard({ tasks, onTaskClick }: KanbanBoardProps) {
  // Group tasks by status
  const todoTasks = tasks.filter((task) => task.status === 'todo');
  const inProgressTasks = tasks.filter((task) => task.status === 'in_progress');
  const doneTasks = tasks.filter((task) => task.status === 'done');

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
      <KanbanColumn
        title="To Do"
        status="todo"
        tasks={todoTasks}
        onTaskClick={onTaskClick}
      />
      <KanbanColumn
        title="In Progress"
        status="in_progress"
        tasks={inProgressTasks}
        onTaskClick={onTaskClick}
      />
      <KanbanColumn
        title="Done"
        status="done"
        tasks={doneTasks}
        onTaskClick={onTaskClick}
      />
    </div>
  );
}
