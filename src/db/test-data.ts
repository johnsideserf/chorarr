import { db } from './index';
import { users, tasks, categories } from './schema';
import bcrypt from 'bcrypt';
import { eq } from 'drizzle-orm';

async function createTestData() {
  // Check if test user already exists
  const existingUser = db.select().from(users).where(eq(users.email, 'test@example.com')).get();

  let userId: number;

  if (existingUser) {
    console.log('Test user already exists');
    userId = existingUser.id;
  } else {
    // Create test user
    const passwordHash = await bcrypt.hash('password123', 10);
    const result = db.insert(users).values({
      name: 'Test User',
      email: 'test@example.com',
      passwordHash,
    }).run();
    userId = Number(result.lastInsertRowid);
    console.log('Created test user with id:', userId);
  }

  // Get categories
  const allCategories = db.select().from(categories).all();
  if (allCategories.length === 0) {
    console.log('No categories found. Run db:seed first.');
    return;
  }

  // Check if there are existing tasks
  const existingTasks = db.select().from(tasks).all();
  if (existingTasks.length > 0) {
    console.log('Tasks already exist:', existingTasks.length);
    return;
  }

  // Create sample tasks
  const sampleTasks = [
    { title: 'Clean kitchen counters', categoryName: 'Kitchen', status: 'todo' as const },
    { title: 'Vacuum living room', categoryName: 'Living Room', status: 'todo' as const },
    { title: 'Do laundry', categoryName: 'Bedroom', status: 'in_progress' as const },
    { title: 'Wash dishes', categoryName: 'Kitchen', status: 'in_progress' as const },
    { title: 'Take out trash', categoryName: 'General', status: 'done' as const },
    { title: 'Mow the lawn', categoryName: 'Yard', status: 'todo' as const, dueDate: new Date(Date.now() - 86400000).toISOString().split('T')[0] }, // Yesterday (overdue)
    { title: 'Clean bathroom', categoryName: 'Bathroom', status: 'todo' as const, dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0] }, // Tomorrow
  ];

  for (const task of sampleTasks) {
    const category = allCategories.find(c => c.name === task.categoryName);
    if (category) {
      db.insert(tasks).values({
        title: task.title,
        status: task.status,
        categoryId: category.id,
        createdById: userId,
        assignedToId: task.status !== 'done' ? userId : null, // Assign some tasks
        dueDate: task.dueDate || null,
      }).run();
      console.log('Created task:', task.title);
    }
  }

  console.log('Test data created successfully!');
}

createTestData().catch(console.error);
