import Header from "@/components/Header";
import KanbanBoard from "@/components/KanbanBoard";
import { getTasks } from "@/app/actions/tasks";

export default async function Home() {
  const result = await getTasks();
  const tasks = result.success ? result.tasks ?? [] : [];

  return (
    <div className="min-h-screen bg-zinc-50">
      <Header />
      <main className="p-4 md:p-6">
        <KanbanBoard tasks={tasks} />
      </main>
    </div>
  );
}
