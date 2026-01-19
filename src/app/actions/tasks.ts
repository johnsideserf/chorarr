'use server';

import { db } from '@/db';
import { tasks, users, categories } from '@/db/schema';
import { auth } from '@/auth';
import { eq, sql, isNull, asc, desc } from 'drizzle-orm';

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

// Task with relations type
export type TaskWithRelations = {
  id: number;
  title: string;
  description: string | null;
  status: 'todo' | 'in_progress' | 'done';
  dueDate: string | null;
  categoryId: number;
  assignedToId: number | null;
  createdById: number;
  createdAt: string;
  updatedAt: string;
  category: {
    id: number;
    name: string;
    color: string;
    icon: string | null;
  };
  assignee: {
    id: number;
    name: string;
    email: string;
  } | null;
  createdBy: {
    id: number;
    name: string;
    email: string;
  };
};

export type TaskListResult = {
  success: boolean;
  error?: string;
  tasks?: TaskWithRelations[];
};

// Helper function to transform raw query results to TaskWithRelations
function transformTaskResults(rows: {
  tasks: typeof tasks.$inferSelect;
  categories: typeof categories.$inferSelect;
  assignee: typeof users.$inferSelect | null;
  createdBy: typeof users.$inferSelect;
}[]): TaskWithRelations[] {
  return rows.map(row => ({
    id: row.tasks.id,
    title: row.tasks.title,
    description: row.tasks.description,
    status: row.tasks.status as 'todo' | 'in_progress' | 'done',
    dueDate: row.tasks.dueDate,
    categoryId: row.tasks.categoryId,
    assignedToId: row.tasks.assignedToId,
    createdById: row.tasks.createdById,
    createdAt: row.tasks.createdAt,
    updatedAt: row.tasks.updatedAt,
    category: {
      id: row.categories.id,
      name: row.categories.name,
      color: row.categories.color,
      icon: row.categories.icon,
    },
    assignee: row.assignee ? {
      id: row.assignee.id,
      name: row.assignee.name,
      email: row.assignee.email,
    } : null,
    createdBy: {
      id: row.createdBy.id,
      name: row.createdBy.name,
      email: row.createdBy.email,
    },
  }));
}

// Get all tasks with category and assignee info
// Sorted by dueDate (nulls last), then createdAt
export async function getTasks(): Promise<TaskListResult> {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return { success: false, error: 'Unauthorized' };
  }

  try {
    // Alias for assignee user to distinguish from createdBy user
    const assignee = db
      .select()
      .from(users)
      .as('assignee');

    const createdBy = db
      .select()
      .from(users)
      .as('createdBy');

    const results = db
      .select({
        tasks: tasks,
        categories: categories,
        assignee: {
          id: users.id,
          name: users.name,
          email: users.email,
          passwordHash: users.passwordHash,
          createdAt: users.createdAt,
        },
        createdBy: {
          id: sql<number>`createdByUser.id`.as('createdById'),
          name: sql<string>`createdByUser.name`.as('createdByName'),
          email: sql<string>`createdByUser.email`.as('createdByEmail'),
          passwordHash: sql<string>`createdByUser.password_hash`.as('createdByPasswordHash'),
          createdAt: sql<string>`createdByUser.created_at`.as('createdByCreatedAt'),
        },
      })
      .from(tasks)
      .innerJoin(categories, eq(tasks.categoryId, categories.id))
      .leftJoin(users, eq(tasks.assignedToId, users.id))
      .innerJoin(
        sql`users as createdByUser`,
        sql`${tasks.createdById} = createdByUser.id`
      )
      .orderBy(
        sql`CASE WHEN ${tasks.dueDate} IS NULL THEN 1 ELSE 0 END`,
        asc(tasks.dueDate),
        asc(tasks.createdAt)
      )
      .all();

    const transformedTasks = transformTaskResults(results);
    return { success: true, tasks: transformedTasks };
  } catch (error) {
    console.error('Get tasks error:', error);
    return { success: false, error: 'Failed to fetch tasks' };
  }
}

// Get tasks assigned to current user
// Sorted by dueDate (nulls last), then createdAt
export async function getMyTasks(): Promise<TaskListResult> {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return { success: false, error: 'Unauthorized' };
  }

  try {
    const results = db
      .select({
        tasks: tasks,
        categories: categories,
        assignee: {
          id: users.id,
          name: users.name,
          email: users.email,
          passwordHash: users.passwordHash,
          createdAt: users.createdAt,
        },
        createdBy: {
          id: sql<number>`createdByUser.id`.as('createdById'),
          name: sql<string>`createdByUser.name`.as('createdByName'),
          email: sql<string>`createdByUser.email`.as('createdByEmail'),
          passwordHash: sql<string>`createdByUser.password_hash`.as('createdByPasswordHash'),
          createdAt: sql<string>`createdByUser.created_at`.as('createdByCreatedAt'),
        },
      })
      .from(tasks)
      .innerJoin(categories, eq(tasks.categoryId, categories.id))
      .leftJoin(users, eq(tasks.assignedToId, users.id))
      .innerJoin(
        sql`users as createdByUser`,
        sql`${tasks.createdById} = createdByUser.id`
      )
      .where(eq(tasks.assignedToId, userId))
      .orderBy(
        sql`CASE WHEN ${tasks.dueDate} IS NULL THEN 1 ELSE 0 END`,
        asc(tasks.dueDate),
        asc(tasks.createdAt)
      )
      .all();

    const transformedTasks = transformTaskResults(results);
    return { success: true, tasks: transformedTasks };
  } catch (error) {
    console.error('Get my tasks error:', error);
    return { success: false, error: 'Failed to fetch tasks' };
  }
}

// Get unassigned tasks
// Sorted by dueDate (nulls last), then createdAt
export async function getUnassignedTasks(): Promise<TaskListResult> {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return { success: false, error: 'Unauthorized' };
  }

  try {
    const results = db
      .select({
        tasks: tasks,
        categories: categories,
        assignee: {
          id: users.id,
          name: users.name,
          email: users.email,
          passwordHash: users.passwordHash,
          createdAt: users.createdAt,
        },
        createdBy: {
          id: sql<number>`createdByUser.id`.as('createdById'),
          name: sql<string>`createdByUser.name`.as('createdByName'),
          email: sql<string>`createdByUser.email`.as('createdByEmail'),
          passwordHash: sql<string>`createdByUser.password_hash`.as('createdByPasswordHash'),
          createdAt: sql<string>`createdByUser.created_at`.as('createdByCreatedAt'),
        },
      })
      .from(tasks)
      .innerJoin(categories, eq(tasks.categoryId, categories.id))
      .leftJoin(users, eq(tasks.assignedToId, users.id))
      .innerJoin(
        sql`users as createdByUser`,
        sql`${tasks.createdById} = createdByUser.id`
      )
      .where(isNull(tasks.assignedToId))
      .orderBy(
        sql`CASE WHEN ${tasks.dueDate} IS NULL THEN 1 ELSE 0 END`,
        asc(tasks.dueDate),
        asc(tasks.createdAt)
      )
      .all();

    const transformedTasks = transformTaskResults(results);
    return { success: true, tasks: transformedTasks };
  } catch (error) {
    console.error('Get unassigned tasks error:', error);
    return { success: false, error: 'Failed to fetch tasks' };
  }
}

// Types for categories and users
export type Category = {
  id: number;
  name: string;
  color: string;
  icon: string | null;
};

export type User = {
  id: number;
  name: string;
  email: string;
};

export type CategoriesResult = {
  success: boolean;
  error?: string;
  categories?: Category[];
};

export type UsersResult = {
  success: boolean;
  error?: string;
  users?: User[];
};

// Get all categories
export async function getCategories(): Promise<CategoriesResult> {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return { success: false, error: 'Unauthorized' };
  }

  try {
    const results = db
      .select({
        id: categories.id,
        name: categories.name,
        color: categories.color,
        icon: categories.icon,
      })
      .from(categories)
      .orderBy(asc(categories.name))
      .all();

    return { success: true, categories: results };
  } catch (error) {
    console.error('Get categories error:', error);
    return { success: false, error: 'Failed to fetch categories' };
  }
}

// Claim a task (assign to current user)
export async function claimTask(taskId: number): Promise<TaskResult> {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return { success: false, error: 'Unauthorized' };
  }

  if (!taskId) {
    return { success: false, error: 'Task ID is required' };
  }

  // Check if task exists and is unassigned
  const existingTask = db.select().from(tasks).where(eq(tasks.id, taskId)).get();
  if (!existingTask) {
    return { success: false, error: 'Task not found' };
  }

  if (existingTask.assignedToId !== null) {
    return { success: false, error: 'Task is already assigned' };
  }

  try {
    db.update(tasks)
      .set({
        assignedToId: userId,
        updatedAt: sql`(datetime('now'))`,
      })
      .where(eq(tasks.id, taskId))
      .run();

    return { success: true, taskId };
  } catch (error) {
    console.error('Claim task error:', error);
    return { success: false, error: 'Failed to claim task' };
  }
}

// Get all users (for assignee dropdown)
export async function getUsers(): Promise<UsersResult> {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return { success: false, error: 'Unauthorized' };
  }

  try {
    const results = db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
      })
      .from(users)
      .orderBy(asc(users.name))
      .all();

    return { success: true, users: results };
  } catch (error) {
    console.error('Get users error:', error);
    return { success: false, error: 'Failed to fetch users' };
  }
}
