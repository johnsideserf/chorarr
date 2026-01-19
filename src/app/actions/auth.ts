'use server';

import bcrypt from 'bcrypt';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { signOut } from '@/auth';

export type RegisterResult = {
  success: boolean;
  error?: string;
};

export async function registerUser(formData: FormData): Promise<RegisterResult> {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const confirmPassword = formData.get('confirmPassword') as string;

  // Validation
  if (!name || !email || !password || !confirmPassword) {
    return { success: false, error: 'All fields are required' };
  }

  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { success: false, error: 'Invalid email format' };
  }

  // Password minimum 8 characters
  if (password.length < 8) {
    return { success: false, error: 'Password must be at least 8 characters' };
  }

  // Passwords match
  if (password !== confirmPassword) {
    return { success: false, error: 'Passwords do not match' };
  }

  // Check if email already exists
  const existingUser = db.select().from(users).where(eq(users.email, email)).get();
  if (existingUser) {
    return { success: false, error: 'An account with this email already exists' };
  }

  // Hash password with bcrypt
  const passwordHash = await bcrypt.hash(password, 10);

  // Insert user
  try {
    db.insert(users).values({
      name,
      email,
      passwordHash,
    }).run();

    return { success: true };
  } catch (error) {
    console.error('Registration error:', error);
    return { success: false, error: 'Failed to create account' };
  }
}

export async function logout(): Promise<void> {
  await signOut({ redirectTo: '/login' });
}
