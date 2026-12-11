import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  cn,
  formatShortDate,
  getAvatarTone,
  getInitials,
  getStatusTextClass,
} from '../../lib/utils.ts';
import {
  CLIENT_CATEGORIES,
  CLIENT_STATUSES,
  type Client,
  type ClientCategory,
  type ClientStatus,
  type SortField,
  type SortOrder,
} from '../../types/client.ts';
import { TableRowSkeleton } from '../ui/Skeleton.tsx';

interface ClientDirectoryTableProps {
  clients: Client[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  loading: boolean;
  search: string;
  statusFilter: ClientStatus | 'All';
  categoryFilter: ClientCategory | 'All';
  sortField: SortField;
  sortOrder: SortOrder;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (status: ClientStatus | 'All') => void;
  onCategoryFilterChange: (category: ClientCategory | 'All') => void;
  onSortChange: (field: SortField, order: SortOrder) => void;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
  onViewClient: (id: string) => void;
  onEditClient: (id: string) => void;
  onDeleteClient: (client: Client) => void;
  onAddClient: () => void;
}

export function ClientDirectoryTable({
  clients,
  total,
  page,
  limit,
  totalPages,
  loading,
  search,
  statusFilter,
  categoryFilter,
  sortField,
  sortOrder,
  onSearchChange,
  onStatusFilterChange,
  onCategoryFilterChange,
  onSortChange,
  onPageChange,
  onClearFilters,
  onViewClient,
  onEditClient,
  onDeleteClient,
  onAddClient,
}: ClientDirectoryTableProps) {
  const hasActiveFilters =
    search.trim().length > 0 || statusFilter !== 'All' || categoryFilter !== 'All';

  const startIndex = total === 0 ? 0 : (page - 1) * limit + 1;
  const endIndex = Math.min(page * limit, total);

  const handleHeaderSort = (field: SortField) => {
    if (sortField === field) {
      onSortChange(field, sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      onSortChange(field, field === 'created_at' ? 'desc' : 'asc');
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    }
    return sortOrder === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-indigo-600" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-indigo-600" />
    );
  };

  const statusOptions: Array<ClientStatus | 'All'> = ['All', ...CLIENT_STATUSES];

  return (
    <section className="rounded-xl border border-slate-200 bg-white">
      {/* Toolbar */}
      <div className="border-b border-slate-200 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Client Directory</h2>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              {loading
                ? 'Loading client records...'
                : total === 0
                  ? '0 clients found'
                  : `Showing ${startIndex}–${endIndex} of ${total} client${total === 1 ? '' : 's'}`}
            </p>
          </div>

          {/* Search & Dropdown Filters */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Name, email, company, phone..."
                aria-label="Filter directory by search"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              value={categoryFilter}
              onChange={(e) =>
                onCategoryFilterChange(e.target.value as ClientCategory | 'All')
              }
              aria-label="Filter by category"
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="All">All Categories</option>
              {CLIENT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={`${sortField}:${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split(':') as [SortField, SortOrder];
                onSortChange(field, order);
              }}
              aria-label="Sort clients"
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="created_at:desc">Newest Added</option>
              <option value="created_at:asc">Oldest Added</option>
              <option value="first_name:asc">Name (A–Z)</option>
              <option value="first_name:desc">Name (Z–A)</option>
              <option value="company_name:asc">Company (A–Z)</option>
              <option value="company_name:desc">Company (Z–A)</option>
            </select>
          </div>
        </div>

        {/* Interactive Status Segmented Tabs + Clear Filters */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter by client status"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {statusOptions.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onStatusFilterChange(status)}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900',
                  )}
                >
                  {status === 'All' ? 'All Statuses' : status}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {!loading && clients.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500">
            <Users className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            {hasActiveFilters ? 'No matching clients found' : 'No clients in your directory yet'}
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-slate-500">
            {hasActiveFilters
              ? 'Try adjusting your search keywords, status tab, or category filter to view matching client records.'
              : 'Add your first client record to start organizing contacts, company details, and account statuses.'}
          </p>
          <div className="mt-6 flex items-center gap-3">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Clear All Filters</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onAddClient}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>Add First Client</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Structured Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleHeaderSort('first_name')}
                      className="inline-flex items-center gap-1.5 hover:text-slate-900 whitespace-nowrap"
                    >
                      <span>Client Name</span>
                      {renderSortIcon('first_name')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleHeaderSort('company_name')}
                      className="inline-flex items-center gap-1.5 hover:text-slate-900 whitespace-nowrap"
                    >
                      <span>Company</span>
                      {renderSortIcon('company_name')}
                    </button>
                  </th>
                  <th className="px-4 py-3 whitespace-nowrap">Email</th>
                  <th className="px-4 py-3 whitespace-nowrap">Phone</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleHeaderSort('category')}
                      className="inline-flex items-center gap-1.5 hover:text-slate-900 whitespace-nowrap"
                    >
                      <span>Category</span>
                      {renderSortIcon('category')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleHeaderSort('status')}
                      className="inline-flex items-center gap-1.5 hover:text-slate-900 whitespace-nowrap"
                    >
                      <span>Status</span>
                      {renderSortIcon('status')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleHeaderSort('created_at')}
                      className="inline-flex items-center gap-1.5 hover:text-slate-900 whitespace-nowrap"
                    >
                      <span>Date Added</span>
                      {renderSortIcon('created_at')}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <TableRowSkeleton rows={6} />
                ) : (
                  clients.map((client) => {
                    const fullName = `${client.first_name} ${client.last_name}`;
                    const initials = getInitials(client.first_name, client.last_name);
                    const tone = getAvatarTone(client.email);
                    return (
                      <tr
                        key={client.id}
                        className="group transition-colors hover:bg-slate-50/80"
                      >
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => onViewClient(client.id)}
                            className="flex items-center gap-3 text-left focus:outline-none focus-visible:underline"
                          >
                            <span
                              className={cn(
                                'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-semibold',
                                tone,
                              )}
                            >
                              {initials}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-900 group-hover:text-indigo-700">
                                {fullName}
                              </p>
                              {client.job_title && (
                                <p className="truncate text-xs text-slate-500">
                                  {client.job_title}
                                </p>
                              )}
                            </div>
                          </button>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-slate-800">{client.company_name}</p>
                          {client.industry && (
                            <p className="text-xs text-slate-500">{client.industry}</p>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">
                          <a
                            href={`mailto:${client.email}`}
                            className="hover:text-indigo-700 hover:underline"
                          >
                            {client.email}
                          </a>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                          {client.phone}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                          {client.category}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span
                            className={cn(
                              'text-xs font-semibold',
                              getStatusTextClass(client.status),
                            )}
                          >
                            {client.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                          {formatShortDate(client.created_at)}
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => onViewClient(client.id)}
                              title="View Details"
                              aria-label={`View details for ${fullName}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditClient(client.id)}
                              title="Edit Client"
                              aria-label={`Edit ${fullName}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteClient(client)}
                              title="Delete Client"
                              aria-label={`Delete ${fullName}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Card List */}
          <div className="divide-y divide-slate-100 md:hidden">
            {loading ? (
              <div className="space-y-3 p-4">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-28 animate-pulse rounded-lg border border-slate-100 bg-slate-50"
                  />
                ))}
              </div>
            ) : (
              clients.map((client) => {
                const fullName = `${client.first_name} ${client.last_name}`;
                const initials = getInitials(client.first_name, client.last_name);
                const tone = getAvatarTone(client.email);
                return (
                  <div key={client.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onViewClient(client.id)}
                        className="flex min-w-0 items-center gap-3 text-left"
                      >
                        <span
                          className={cn(
                            'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-xs font-semibold',
                            tone,
                          )}
                        >
                          {initials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {fullName}
                          </p>
                          <p className="truncate text-xs text-slate-600">
                            {client.company_name}
                          </p>
                        </div>
                      </button>

                      <span
                        className={cn(
                          'text-xs font-semibold shrink-0',
                          getStatusTextClass(client.status),
                        )}
                      >
                        {client.status}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-slate-600">
                      <p className="truncate">{client.email}</p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-500">
                        <span className="font-mono tabular-nums">{client.phone}</span>
                        <span aria-hidden="true">·</span>
                        <span>{client.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatShortDate(client.created_at)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onViewClient(client.id)}
                        className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Details</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditClient(client.id)}
                        className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteClient(client)}
                        aria-label={`Delete ${fullName}`}
                        className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-xs text-slate-500 tabular-nums">
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onPageChange(page - 1)}
                disabled={page <= 1 || loading}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Previous</span>
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1)
                .filter((p) => {
                  if (totalPages <= 5) return true;
                  return Math.abs(p - page) <= 1 || p === 1 || p === totalPages;
                })
                .map((pageNum, idx, arr) => {
                  const prev = arr[idx - 1];
                  const showEllipsis = prev !== undefined && pageNum - prev > 1;
                  return (
                    <span key={pageNum} className="inline-flex items-center gap-1">
                      {showEllipsis && (
                        <span className="px-1 text-xs text-slate-400">…</span>
                      )}
                      <button
                        type="button"
                        onClick={() => onPageChange(pageNum)}
                        disabled={loading}
                        className={cn(
                          'inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 text-xs font-medium tabular-nums transition-colors',
                          pageNum === page
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
                        )}
                      >
                        {pageNum}
                      </button>
                    </span>
                  );
                })}

              <button
                type="button"
                onClick={() => onPageChange(page + 1)}
                disabled={page >= totalPages || loading}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
