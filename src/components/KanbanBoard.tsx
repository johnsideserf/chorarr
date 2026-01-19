'use client';

import { useState } from 'react';
import { DndContext, DragOverlay, DragStartEvent, DragEndEvent, closestCorners, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { TaskWithRelations, updateTask } from '@/app/actions/tasks';
import KanbanColumn from './KanbanColumn';
import TaskCard from './TaskCard';

type KanbanBoardProps = {
  tasks: TaskWithRelations[];
  onTaskClick?: (task: TaskWithRelations) => void;
};

type TaskStatus = 'todo' | 'in_progress' | 'done';

export default function KanbanBoard({ tasks: initialTasks, onTaskClick }: KanbanBoardProps) {
  // Local state for optimistic updates
  const [tasks, setTasks] = useState<TaskWithRelations[]>(initialTasks);
  const [activeTask, setActiveTask] = useState<TaskWithRelations | null>(null);

  // Configure sensors to prevent accidental drags on clicks
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px movement required before drag starts
      },
    })
  );

  // Group tasks by status
  const todoTasks = tasks.filter((task) => task.status === 'todo');
  const inProgressTasks = tasks.filter((task) => task.status === 'in_progress');
  const doneTasks = tasks.filter((task) => task.status === 'done');

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find((t) => t.id === active.id);
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id as number;
    const newStatus = over.id as TaskStatus;

    // Find the task being dragged
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === newStatus) return;

    // Optimistic update: update local state immediately
    setTasks((prevTasks) =>
      prevTasks.map((t) =>
        t.id === taskId ? { ...t, status: newStatus } : t
      )
    );

    // Server update
    const result = await updateTask({ taskId, status: newStatus });

    // Revert on failure
    if (!result.success) {
      setTasks((prevTasks) =>
        prevTasks.map((t) =>
          t.id === taskId ? { ...t, status: task.status } : t
        )
      );
      console.error('Failed to update task status:', result.error);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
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

      {/* Drag overlay for visual feedback */}
      <DragOverlay>
        {activeTask ? (
          <div className="opacity-90 transform rotate-3">
            <TaskCard task={activeTask} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
