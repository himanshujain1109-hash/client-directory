import { Clock, UserCheck, UserMinus, Users } from 'lucide-react';
import type { DashboardStats } from '../../types/client.ts';
import { StatCardSkeleton } from '../ui/Skeleton.tsx';

interface StatsCardsProps {
  stats: DashboardStats | null;
  loading: boolean;
  onQuickFilterStatus?: (status: 'All' | 'Active' | 'Inactive' | 'Prospect') => void;
}

export function StatsCards({ stats, loading, onQuickFilterStatus }: StatsCardsProps) {
  if (loading && !stats) {
    return (
      <section aria-label="Directory statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </section>
    );
  }

  const total = stats?.totalClients ?? 0;
  const active = stats?.activeClients ?? 0;
  const inactive = stats?.inactiveClients ?? 0;
  const prospects = stats?.prospectClients ?? 0;
  const recent = stats?.recentlyAddedClients ?? 0;

  const activePct = total > 0 ? Math.round((active / total) * 100) : 0;
  const inactivePct = total > 0 ? Math.round((inactive / total) * 100) : 0;

  const cards = [
    {
      label: 'Total Clients',
      value: total,
      sublabel: `${prospects} prospect${prospects === 1 ? '' : 's'} in pipeline`,
      icon: Users,
      iconBg: 'bg-slate-100 text-slate-700',
      filterStatus: 'All' as const,
    },
    {
      label: 'Active Clients',
      value: active,
      sublabel: `${activePct}% of total directory`,
      icon: UserCheck,
      iconBg: 'bg-emerald-50 text-emerald-700',
      filterStatus: 'Active' as const,
    },
    {
      label: 'Inactive Clients',
      value: inactive,
      sublabel: `${inactivePct}% archived or paused`,
      icon: UserMinus,
      iconBg: 'bg-slate-100 text-slate-600',
      filterStatus: 'Inactive' as const,
    },
    {
      label: 'Recently Added',
      value: recent,
      sublabel: 'Added in the last 7 days',
      icon: Clock,
      iconBg: 'bg-indigo-50 text-indigo-700',
      filterStatus: 'All' as const,
    },
  ];

  return (
    <section aria-label="Directory statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <button
            key={card.label}
            type="button"
            onClick={() => onQuickFilterStatus?.(card.filterStatus)}
            className="group rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">{card.label}</span>
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.iconBg}`}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {card.value}
            </p>
            <p className="mt-1.5 text-xs text-slate-500 tabular-nums">{card.sublabel}</p>
          </button>
        );
      })}
    </section>
  );
}
