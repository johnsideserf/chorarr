import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

// Schema will be expanded in future user stories
export const placeholder = sqliteTable('_placeholder', {
  id: integer('id').primaryKey(),
});
