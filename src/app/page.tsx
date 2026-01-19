import Header from "@/components/Header";
import KanbanBoard from "@/components/KanbanBoard";
import { getTasks, getCategories, getUsers } from "@/app/actions/tasks";
import { auth } from "@/auth";

type SearchParams = Promise<{ view?: string; category?: string }>;

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const session = await auth();
  const params = await searchParams;
  const view = params.view === 'my' ? 'my' : 'all';
  const categoryFilter = params.category ? parseInt(params.category, 10) : null;

  const [tasksResult, categoriesResult, usersResult] = await Promise.all([
    getTasks(),
    getCategories(),
    getUsers(),
  ]);

  const tasks = tasksResult.success ? tasksResult.tasks ?? [] : [];
  const categories = categoriesResult.success ? categoriesResult.categories ?? [] : [];
  const users = usersResult.success ? usersResult.users ?? [] : [];

  // Get current user info
  const currentUser = {
    id: session?.user?.id ? parseInt(session.user.id, 10) : 0,
    name: session?.user?.name ?? 'Unknown',
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
      <Header />
      <main className="p-4 md:p-6">
        <KanbanBoard
          tasks={tasks}
          categories={categories}
          users={users}
          currentUser={currentUser}
          view={view}
          categoryFilter={categoryFilter}
        />
      </main>
    </div>
  );
}
