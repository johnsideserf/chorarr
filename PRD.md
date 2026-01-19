# PRD: Chorarr - Household Chore Task Board

## Introduction

Chorarr is a self-hosted web application for managing household chores between two people. It provides a shared task board where users can create chores, assign them to each other (or leave them open to claim), organize by room/category, and track completion via a Kanban-style interface. Designed to run locally on a homelab with simple SQLite storage.

## Goals

- Provide a shared task board accessible to both household members
- Allow task creation with due dates and room/category organization
- Support both direct assignment and open "claim" workflow
- Display tasks in Kanban columns (To Do, In Progress, Done)
- Offer filtered views: "My Tasks" and "All Tasks"
- Secure access with user accounts and authentication
- Run entirely self-hosted with minimal dependencies (SQLite, no external DB)

## User Stories

### US-001: Initialize Next.js project with SQLite and Tailwind
**Description:** As a developer, I need the base project structure so I can build the application.

**Acceptance Criteria:**
- [x] Next.js 14+ project with App Router initialized
- [x] SQLite database configured with Drizzle ORM
- [x] Tailwind CSS installed and configured
- [x] Project runs with `npm run dev`
- [x] Typecheck passes

---

### US-002: Create database schema for users
**Description:** As a developer, I need a users table to store account information.

**Acceptance Criteria:**
- [x] Users table with fields: id, name, email, passwordHash, createdAt
- [x] Email is unique
- [x] Migration runs successfully
- [x] Typecheck passes

---

### US-003: Create database schema for categories
**Description:** As a developer, I need a categories table to organize chores by room/area.

**Acceptance Criteria:**
- [x] Categories table with fields: id, name, color, icon (optional)
- [x] Name is unique
- [x] Migration runs successfully
- [x] Typecheck passes

---

### US-004: Create database schema for tasks
**Description:** As a developer, I need a tasks table to store chore information.

**Acceptance Criteria:**
- [x] Tasks table with fields: id, title, description (nullable), status (todo/in_progress/done), dueDate (nullable), categoryId (foreign key), assignedToId (nullable foreign key to users), createdById (foreign key to users), createdAt, updatedAt
- [x] Status defaults to 'todo'
- [x] assignedToId nullable allows "unassigned/claimable" tasks
- [x] Migration runs successfully
- [x] Typecheck passes

---

### US-005: Seed default categories
**Description:** As a user, I want predefined room categories so I don't have to set them up manually.

**Acceptance Criteria:**
- [x] Seed script creates categories: Kitchen, Bathroom, Bedroom, Living Room, Garage, Yard, General
- [x] Each category has a distinct color
- [x] Seed runs without error on fresh database
- [x] Typecheck passes

---

### US-006: Implement user registration
**Description:** As a visitor, I want to create an account so I can access the task board.

**Acceptance Criteria:**
- [x] Registration page at /register
- [x] Form fields: name, email, password, confirm password
- [x] Password hashed with bcrypt before storage
- [x] Validation: email format, password minimum 8 characters, passwords match
- [x] Redirects to login on success
- [x] Shows error messages for validation failures
- [x] Typecheck passes
- [x] Verify changes work in browser

---

### US-007: Implement user login
**Description:** As a user, I want to log in so I can access my tasks.

**Acceptance Criteria:**
- [x] Login page at /login
- [x] Form fields: email, password
- [x] Uses NextAuth.js with Credentials provider
- [x] Creates session on successful login
- [x] Redirects to dashboard (/) on success
- [x] Shows error for invalid credentials
- [x] Typecheck passes
- [x] Verify changes work in browser

---

### US-008: Implement logout and auth protection
**Description:** As a user, I want protected routes and the ability to log out.

**Acceptance Criteria:**
- [x] Logout button in header/nav that ends session
- [x] Middleware redirects unauthenticated users to /login
- [x] /login and /register accessible without auth
- [x] All other routes require authentication
- [x] Typecheck passes
- [x] Verify changes work in browser

---

### US-009: Create task server actions
**Description:** As a developer, I need server actions to create, update, and delete tasks.

**Acceptance Criteria:**
- [x] `createTask` action: accepts title, description, dueDate, categoryId, assignedToId (optional)
- [x] `updateTask` action: accepts taskId and fields to update (title, description, status, dueDate, categoryId, assignedToId)
- [x] `deleteTask` action: accepts taskId, deletes task
- [x] All actions verify user is authenticated
- [x] Typecheck passes

---

### US-010: Create task list server actions
**Description:** As a developer, I need server actions to fetch tasks with filtering.

**Acceptance Criteria:**
- [x] `getTasks` action: returns all tasks with category and assignee info
- [x] `getMyTasks` action: returns tasks assigned to current user
- [x] `getUnassignedTasks` action: returns tasks with no assignee
- [x] Actions return tasks sorted by dueDate (nulls last), then createdAt
- [x] Typecheck passes

---

### US-011: Build task card component
**Description:** As a user, I want to see task details at a glance on a card.

**Acceptance Criteria:**
- [ ] TaskCard component displays: title, category badge (with color), assignee name (or "Unassigned"), due date (if set)
- [ ] Visual indicator if task is overdue (past due date and not done)
- [ ] Clicking card opens edit modal (modal built in later story)
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-012: Build Kanban board layout
**Description:** As a user, I want to see tasks organized in columns by status.

**Acceptance Criteria:**
- [ ] Three columns: "To Do", "In Progress", "Done"
- [ ] Each column displays TaskCards for tasks with matching status
- [ ] Columns are scrollable if content overflows
- [ ] Responsive: columns stack on mobile
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-013: Implement drag-and-drop status changes
**Description:** As a user, I want to drag tasks between columns to change their status.

**Acceptance Criteria:**
- [ ] Can drag TaskCard from one column to another
- [ ] Dropping in a column updates task status via server action
- [ ] UI updates optimistically
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-014: Build task creation modal
**Description:** As a user, I want to create new chores from the board.

**Acceptance Criteria:**
- [ ] "Add Task" button visible on board
- [ ] Clicking opens modal with form: title (required), description, due date picker, category dropdown, assignee dropdown (includes "Unassigned" option)
- [ ] Submit creates task and closes modal
- [ ] New task appears in "To Do" column
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-015: Build task edit modal
**Description:** As a user, I want to edit or delete existing tasks.

**Acceptance Criteria:**
- [ ] Clicking a TaskCard opens edit modal
- [ ] Modal pre-filled with current task data
- [ ] Can edit all fields: title, description, due date, category, assignee
- [ ] Save button updates task
- [ ] Delete button (with confirmation) removes task
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-016: Implement task claiming
**Description:** As a user, I want to claim unassigned tasks for myself.

**Acceptance Criteria:**
- [ ] Unassigned TaskCards show "Claim" button
- [ ] Clicking "Claim" assigns task to current user
- [ ] Button updates to show current user's name after claiming
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-017: Add "My Tasks" view toggle
**Description:** As a user, I want to filter the board to show only my assigned tasks.

**Acceptance Criteria:**
- [ ] Toggle/tabs in header: "All Tasks" | "My Tasks"
- [ ] "My Tasks" shows only tasks assigned to current user
- [ ] "All Tasks" shows all tasks (default view)
- [ ] Toggle state persists in URL query param
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-018: Add category filter
**Description:** As a user, I want to filter tasks by room/category.

**Acceptance Criteria:**
- [ ] Category filter dropdown in board header
- [ ] Options: "All Categories" + each category name
- [ ] Selecting category shows only matching tasks
- [ ] Filter persists in URL query param
- [ ] Works in combination with "My Tasks" toggle
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-019: Add app header and navigation
**Description:** As a user, I want a consistent header showing who I'm logged in as.

**Acceptance Criteria:**
- [ ] Header shows app name "Chorarr"
- [ ] Shows current user's name
- [ ] Logout button in header
- [ ] Responsive on mobile
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-020: Style polish and empty states
**Description:** As a user, I want a polished UI with helpful empty states.

**Acceptance Criteria:**
- [ ] Empty column shows friendly message (e.g., "No tasks to do!")
- [ ] Empty board (no tasks at all) shows getting started message
- [ ] Consistent spacing and typography throughout
- [ ] Typecheck passes
- [ ] Verify changes work in browser

## Non-Goals

- No mobile native app (web only, but responsive)
- No recurring/repeating tasks in v1
- No notifications or reminders
- No task comments or activity history
- No multiple households or team support (two users only)
- No category management UI (use seeded defaults)
- No task priorities
- No file attachments
- No dark mode in v1

## Technical Considerations

- **Framework:** Next.js 14+ with App Router
- **Database:** SQLite via Drizzle ORM (single file, easy backup)
- **Auth:** NextAuth.js with Credentials provider
- **Styling:** Tailwind CSS
- **Drag & Drop:** Use @dnd-kit/core for Kanban drag-and-drop
- **Deployment:** Can run via `npm start` or containerize with Docker
- **Data location:** SQLite file stored in `./data/chorarr.db` for easy volume mounting
