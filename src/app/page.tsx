import Header from "@/components/Header";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50">
      <Header />
      <main className="p-6">
        <h2 className="text-2xl font-semibold text-zinc-900 mb-4">Dashboard</h2>
        <p className="text-zinc-600">Welcome to Chorarr! Your task board will appear here.</p>
      </main>
    </div>
  );
}
