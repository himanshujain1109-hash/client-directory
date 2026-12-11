import { Menu, Plus, Search, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { formatHeaderDate } from '../../lib/utils.ts';

interface TopHeaderProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: (value: string) => void;
  onAddClient: () => void;
  onOpenMobileMenu: () => void;
  pageTitle?: string;
}

export function TopHeader({
  searchValue,
  onSearchChange,
  onSearchSubmit,
  onAddClient,
  onOpenMobileMenu,
  pageTitle,
}: TopHeaderProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchValue);
  };

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile drawer trigger + Welcome & Date */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
              {pageTitle || 'Welcome back, Claire'}
            </h1>
            <p className="hidden truncate text-xs text-slate-500 sm:block">
              {formatHeaderDate()}
            </p>
          </div>
        </div>

        {/* Right: Quick Search + Primary CTA + Avatar */}
        <div className="flex items-center gap-3 shrink-0">
          <form onSubmit={handleSubmit} className="relative hidden md:block w-64 lg:w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search clients, email, company..."
              aria-label="Search clients"
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>

          <button
            type="button"
            onClick={onAddClient}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">Add New Client</span>
            <span className="sm:hidden">Add</span>
          </button>

          {!avatarFailed ? (
            <img
              src="/src/assets/images/avatar_admin_user_1796999169627.jpg"
              alt="Claire Morrison profile"
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="hidden sm:block h-9 w-9 shrink-0 rounded-full object-cover border border-slate-200"
            />
          ) : (
            <span className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
              CM
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
