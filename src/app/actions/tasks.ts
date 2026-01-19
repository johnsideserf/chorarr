'use server';

import { db } from '@/db';
import { tasks } from '@/db/schema';
import { auth } from '@/auth';
import { eq, sql } from 'drizzle-orm';

export type TaskResult = {
  success: boolean;
  error?: string;
  taskId?: number;
};

// Helper to get authenticated user ID
async function getAuthenticatedUserId(): Promise<number | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  return parseInt(session.user.id, 10);
}

export type CreateTaskInput = {
  title: string;
  description?: string | null;
  dueDate?: string | null;
  categoryId: number;
  assignedToId?: number | null;
};

export async function createTask(input: CreateTaskInput): Promise<TaskResult> {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return { success: false, error: 'Unauthorized' };
  }

  if (!input.title || input.title.trim() === '') {
    return { success: false, error: 'Title is required' };
  }

  if (!input.categoryId) {
    return { success: false, error: 'Category is required' };
  }

  try {
    const result = db.insert(tasks).values({
      title: input.title.trim(),
      description: input.description || null,
      dueDate: input.dueDate || null,
      categoryId: input.categoryId,
      assignedToId: input.assignedToId || null,
      createdById: userId,
      status: 'todo',
    }).run();

    return { success: true, taskId: Number(result.lastInsertRowid) };
  } catch (error) {
    console.error('Create task error:', error);
    return { success: false, error: 'Failed to create task' };
  }
}

export type UpdateTaskInput = {
  taskId: number;
  title?: string;
  description?: string | null;
  status?: 'todo' | 'in_progress' | 'done';
  dueDate?: string | null;
  categoryId?: number;
  assignedToId?: number | null;
};

export async function updateTask(input: UpdateTaskInput): Promise<TaskResult> {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return { success: false, error: 'Unauthorized' };
  }

  if (!input.taskId) {
    return { success: false, error: 'Task ID is required' };
  }

  // Check if task exists
  const existingTask = db.select().from(tasks).where(eq(tasks.id, input.taskId)).get();
  if (!existingTask) {
    return { success: false, error: 'Task not found' };
  }

  // Build update object with only provided fields
  const updateData: Partial<{
    title: string;
    description: string | null;
    status: 'todo' | 'in_progress' | 'done';
    dueDate: string | null;
    categoryId: number;
    assignedToId: number | null;
    updatedAt: ReturnType<typeof sql>;
  }> = {
    updatedAt: sql`(datetime('now'))`,
  };

  if (input.title !== undefined) {
    if (input.title.trim() === '') {
      return { success: false, error: 'Title cannot be empty' };
    }
    updateData.title = input.title.trim();
  }

  if (input.description !== undefined) {
    updateData.description = input.description;
  }

  if (input.status !== undefined) {
    updateData.status = input.status;
  }

  if (input.dueDate !== undefined) {
    updateData.dueDate = input.dueDate;
  }

  if (input.categoryId !== undefined) {
    updateData.categoryId = input.categoryId;
  }

  if (input.assignedToId !== undefined) {
    updateData.assignedToId = input.assignedToId;
  }

  try {
    db.update(tasks)
      .set(updateData)
      .where(eq(tasks.id, input.taskId))
      .run();

    return { success: true, taskId: input.taskId };
  } catch (error) {
    console.error('Update task error:', error);
    return { success: false, error: 'Failed to update task' };
  }
}

export async function deleteTask(taskId: number): Promise<TaskResult> {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return { success: false, error: 'Unauthorized' };
  }

  if (!taskId) {
    return { success: false, error: 'Task ID is required' };
  }

  // Check if task exists
  const existingTask = db.select().from(tasks).where(eq(tasks.id, taskId)).get();
  if (!existingTask) {
    return { success: false, error: 'Task not found' };
  }

  try {
    db.delete(tasks).where(eq(tasks.id, taskId)).run();

    return { success: true, taskId };
  } catch (error) {
    console.error('Delete task error:', error);
    return { success: false, error: 'Failed to delete task' };
  }
}
