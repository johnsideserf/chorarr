'use client';

import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { TaskWithRelations } from '@/app/actions/tasks';
import TaskCard from './TaskCard';

type DraggableTaskCardProps = {
  task: TaskWithRelations;
  onClick?: () => void;
  currentUserName?: string;
  onClaim?: (taskId: number) => void;
};

export default function DraggableTaskCard({ task, onClick, currentUserName, onClaim }: DraggableTaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
  });

  const style = transform
    ? {
        transform: CSS.Translate.toString(transform),
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`touch-none ${isDragging ? 'opacity-50' : ''}`}
    >
      <TaskCard task={task} onClick={onClick} currentUserName={currentUserName} onClaim={onClaim} />
    </div>
  );
}
