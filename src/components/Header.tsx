'use client';

import { useSession } from 'next-auth/react';
import { logout } from '@/app/actions/auth';
import { useTheme } from './ThemeProvider';

function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();

  const cycleTheme = () => {
    if (theme === 'light') setTheme('dark');
    else if (theme === 'dark') setTheme('system');
    else setTheme('light');
  };

  return (
    <button
      onClick={cycleTheme}
      className="p-1.5 sm:p-2 rounded-md text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
      title={`Theme: ${theme} (${resolvedTheme})`}
    >
      {resolvedTheme === 'dark' ? (
        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      ) : (
        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      )}
    </button>
  );
}

export default function Header() {
  const { data: session } = useSession();

  return (
    <header className="bg-white dark:bg-zinc-800 border-b border-zinc-200 dark:border-zinc-700 px-3 py-2 sm:px-4 sm:py-3 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <h1 className="text-lg sm:text-xl font-semibold text-zinc-900 dark:text-zinc-100">Chorarr</h1>
      </div>
      <div className="flex items-center gap-2 sm:gap-4 min-w-0">
        <ThemeToggle />
        {session?.user && (
          <>
            <span className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 truncate max-w-[120px] sm:max-w-none">
              {session.user.name}
            </span>
            <form action={logout}>
              <button
                type="submit"
                className="text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap"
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
