'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { DndContext, DragOverlay, DragStartEvent, DragEndEvent, closestCorners, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { TaskWithRelations, updateTask, claimTask, Category, User } from '@/app/actions/tasks';
import KanbanColumn from './KanbanColumn';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';
import TaskEditModal from './TaskEditModal';

type KanbanBoardProps = {
  tasks: TaskWithRelations[];
  categories: Category[];
  users: User[];
  currentUser: { id: number; name: string };
  view: 'all' | 'my';
  categoryFilter: number | null;
};

type TaskStatus = 'todo' | 'in_progress' | 'done';

export default function KanbanBoard({ tasks: initialTasks, categories, users, currentUser, view, categoryFilter }: KanbanBoardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Local state for optimistic updates
  const [tasks, setTasks] = useState<TaskWithRelations[]>(initialTasks);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskWithRelations | null>(null);
  const [activeTask, setActiveTask] = useState<TaskWithRelations | null>(null);
  const [mounted, setMounted] = useState(false);

  // Fix hydration mismatch with DnD kit
  useEffect(() => {
    setMounted(true);
  }, []);

  // Configure sensors to prevent accidental drags on clicks
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px movement required before drag starts
      },
    })
  );

  // Filter tasks based on view and category
  const filteredTasks = useMemo(() => {
    let result = tasks;

    // Filter by view
    if (view === 'my') {
      result = result.filter((task) => task.assignedToId === currentUser.id);
    }

    // Filter by category
    if (categoryFilter !== null) {
      result = result.filter((task) => task.categoryId === categoryFilter);
    }

    return result;
  }, [tasks, view, currentUser.id, categoryFilter]);

  // Group filtered tasks by status
  const todoTasks = filteredTasks.filter((task) => task.status === 'todo');
  const inProgressTasks = filteredTasks.filter((task) => task.status === 'in_progress');
  const doneTasks = filteredTasks.filter((task) => task.status === 'done');

  // Handle view toggle
  const handleViewChange = (newView: 'all' | 'my') => {
    const params = new URLSearchParams(searchParams.toString());
    if (newView === 'all') {
      params.delete('view');
    } else {
      params.set('view', newView);
    }
    const queryString = params.toString();
    router.push(queryString ? `/?${queryString}` : '/');
  };

  // Handle category filter change
  const handleCategoryChange = (categoryId: number | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (categoryId === null) {
      params.delete('category');
    } else {
      params.set('category', categoryId.toString());
    }
    const queryString = params.toString();
    router.push(queryString ? `/?${queryString}` : '/');
  };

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

  const handleTaskCreated = () => {
    // Refresh the page to get the new task from the server
    router.refresh();
  };

  const handleTaskClick = (task: TaskWithRelations) => {
    setEditingTask(task);
    setIsEditModalOpen(true);
  };

  const handleTaskUpdated = () => {
    // Refresh the page to get the updated task from the server
    router.refresh();
  };

  const handleTaskDeleted = () => {
    // Refresh the page to remove the deleted task
    router.refresh();
  };

  const handleClaim = async (taskId: number) => {
    // Optimistic update: update local state immediately
    setTasks((prevTasks) =>
      prevTasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              assignedToId: currentUser.id,
              assignee: { id: currentUser.id, name: currentUser.name, email: '' },
            }
          : t
      )
    );

    // Server update
    const result = await claimTask(taskId);

    // Revert on failure
    if (!result.success) {
      setTasks((prevTasks) =>
        prevTasks.map((t) =>
          t.id === taskId
            ? { ...t, assignedToId: null, assignee: null }
            : t
        )
      );
      console.error('Failed to claim task:', result.error);
    }
  };

  return (
    <>
      {/* Board Header with Add Task Button and View Toggle */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
              clipRule="evenodd"
            />
          </svg>
          Add Task
        </button>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Category Filter */}
          <select
            value={categoryFilter ?? ''}
            onChange={(e) =>
              handleCategoryChange(e.target.value ? Number(e.target.value) : null)
            }
            className="px-3 py-2 text-sm font-medium border border-zinc-300 dark:border-zinc-600 rounded-md bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          {/* View Toggle */}
          <div className="inline-flex rounded-md border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800">
            <button
              onClick={() => handleViewChange('all')}
              className={`px-4 py-2 text-sm font-medium rounded-l-md transition-colors ${
                view === 'all'
                  ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-700'
              }`}
            >
              All Tasks
            </button>
            <button
              onClick={() => handleViewChange('my')}
              className={`px-4 py-2 text-sm font-medium rounded-r-md border-l border-zinc-300 dark:border-zinc-600 transition-colors ${
                view === 'my'
                  ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-700'
              }`}
            >
              My Tasks
            </button>
          </div>
        </div>
      </div>

      {/* Empty board state - when no tasks exist at all */}
      {tasks.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 px-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg border-2 border-dashed border-zinc-200 dark:border-zinc-700">
          <div className="text-center max-w-md">
            <h3 className="text-xl font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              Welcome to Chorarr!
            </h3>
            <p className="text-zinc-500 dark:text-zinc-400 mb-6">
              Get started by creating your first task. Add chores, assign them to household members, and track progress together.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                  clipRule="evenodd"
                />
              </svg>
              Create Your First Task
            </button>
          </div>
        </div>
      )}

      {/* Empty filtered state - when filters result in no tasks */}
      {tasks.length > 0 && filteredTasks.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 px-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700">
          <div className="text-center max-w-md">
            <h3 className="text-lg font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              No tasks match your filters
            </h3>
            <p className="text-zinc-500 dark:text-zinc-400">
              Try adjusting your view or category filter to see more tasks.
            </p>
          </div>
        </div>
      )}

      {/* Kanban board - only show when there are filtered tasks */}
      {filteredTasks.length > 0 && mounted && (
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
              onTaskClick={handleTaskClick}
              currentUserName={currentUser.name}
              onClaim={handleClaim}
            />
            <KanbanColumn
              title="In Progress"
              status="in_progress"
              tasks={inProgressTasks}
              onTaskClick={handleTaskClick}
              currentUserName={currentUser.name}
              onClaim={handleClaim}
            />
            <KanbanColumn
              title="Done"
              status="done"
              tasks={doneTasks}
              onTaskClick={handleTaskClick}
              currentUserName={currentUser.name}
              onClaim={handleClaim}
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
      )}

      {/* Static columns during SSR/initial load */}
      {filteredTasks.length > 0 && !mounted && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          <KanbanColumn
            title="To Do"
            status="todo"
            tasks={todoTasks}
            onTaskClick={handleTaskClick}
            currentUserName={currentUser.name}
            onClaim={handleClaim}
            draggable={false}
          />
          <KanbanColumn
            title="In Progress"
            status="in_progress"
            tasks={inProgressTasks}
            onTaskClick={handleTaskClick}
            currentUserName={currentUser.name}
            onClaim={handleClaim}
            draggable={false}
          />
          <KanbanColumn
            title="Done"
            status="done"
            tasks={doneTasks}
            onTaskClick={handleTaskClick}
            currentUserName={currentUser.name}
            onClaim={handleClaim}
            draggable={false}
          />
        </div>
      )}

      {/* Task Creation Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onTaskCreated={handleTaskCreated}
        categories={categories}
        users={users}
      />

      {/* Task Edit Modal */}
      <TaskEditModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingTask(null);
        }}
        onTaskUpdated={handleTaskUpdated}
        onTaskDeleted={handleTaskDeleted}
        task={editingTask}
        categories={categories}
        users={users}
      />
    </>
  );
}
