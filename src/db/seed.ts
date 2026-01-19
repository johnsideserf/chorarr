import { db } from './index';
import { categories } from './schema';

const defaultCategories = [
  { name: 'Kitchen', color: '#ef4444' },      // red
  { name: 'Bathroom', color: '#3b82f6' },     // blue
  { name: 'Bedroom', color: '#a855f7' },      // purple
  { name: 'Living Room', color: '#22c55e' },  // green
  { name: 'Garage', color: '#f97316' },       // orange
  { name: 'Yard', color: '#84cc16' },         // lime
  { name: 'General', color: '#6b7280' },      // gray
];

async function seed() {
  console.log('Seeding default categories...');

  for (const category of defaultCategories) {
    try {
      db.insert(categories).values(category).run();
      console.log(`  Created category: ${category.name}`);
    } catch (error) {
      // If category already exists (unique constraint), skip it
      if (error instanceof Error && error.message.includes('UNIQUE constraint failed')) {
        console.log(`  Skipped (already exists): ${category.name}`);
      } else {
        throw error;
      }
    }
  }

  console.log('Seeding complete!');
}

seed();
