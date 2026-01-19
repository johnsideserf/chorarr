import Header from "@/components/Header";
import KanbanBoard from "@/components/KanbanBoard";
import { getTasks, getCategories, getUsers } from "@/app/actions/tasks";

export default async function Home() {
  const [tasksResult, categoriesResult, usersResult] = await Promise.all([
    getTasks(),
    getCategories(),
    getUsers(),
  ]);

  const tasks = tasksResult.success ? tasksResult.tasks ?? [] : [];
  const categories = categoriesResult.success ? categoriesResult.categories ?? [] : [];
  const users = usersResult.success ? usersResult.users ?? [] : [];

  return (
    <div className="min-h-screen bg-zinc-50">
      <Header />
      <main className="p-4 md:p-6">
        <KanbanBoard tasks={tasks} categories={categories} users={users} />
      </main>
    </div>
  );
}
