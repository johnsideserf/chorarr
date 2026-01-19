'use client';

import { useSession } from 'next-auth/react';
import { logout } from '@/app/actions/auth';

export default function Header() {
  const { data: session } = useSession();

  return (
    <header className="bg-white border-b border-zinc-200 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-semibold text-zinc-900">Chorarr</h1>
      </div>
      <div className="flex items-center gap-4">
        {session?.user && (
          <>
            <span className="text-sm text-zinc-600">{session.user.name}</span>
            <form action={logout}>
              <button
                type="submit"
                className="text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors"
              >
                Logout
              </button>
            </form>
          </>
        )}
      </div>
    </header>
  );
}
