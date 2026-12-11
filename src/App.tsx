import { useCallback, useEffect, useMemo, useState } from 'react';
import { ClientDetailView } from './components/clients/ClientDetailView.tsx';
import { ClientDirectoryTable } from './components/clients/ClientDirectoryTable.tsx';
import { DeleteClientModal } from './components/clients/DeleteClientModal.tsx';
import { StatsCards } from './components/dashboard/StatsCards.tsx';
import { ClientForm } from './components/forms/ClientForm.tsx';
import { Sidebar, type NavSection } from './components/layout/Sidebar.tsx';
import { TopHeader } from './components/layout/TopHeader.tsx';
import { SettingsView } from './components/settings/SettingsView.tsx';
import { ErrorBanner, NotFoundView } from './components/ui/ErrorViews.tsx';
import { DetailPageSkeleton } from './components/ui/Skeleton.tsx';
import { ToastProvider, useToast } from './components/ui/Toast.tsx';
import {
  ApiError,
  createClient,
  deleteClient,
  fetchClientById,
  fetchClients,
  fetchDashboardStats,
  updateClient,
} from './lib/api.ts';
import type {
  Client,
  ClientCategory,
  ClientFormInput,
  ClientStatus,
  DashboardStats,
  SortField,
  SortOrder,
} from './types/client.ts';

type ParsedRoute =
  | { view: 'dashboard' }
  | { view: 'clients' }
  | { view: 'new-client' }
  | { view: 'client-detail'; id: string }
  | { view: 'client-edit'; id: string }
  | { view: 'settings' }
  | { view: 'not-found' };

function parsePathname(pathname: string): ParsedRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/dashboard') {
    return { view: 'dashboard' };
  }
  if (clean === '/clients') {
    return { view: 'clients' };
  }
  if (clean === '/clients/new') {
    return { view: 'new-client' };
  }
  if (clean === '/settings') {
    return { view: 'settings' };
  }
  const editMatch = clean.match(/^\/clients\/([^/]+)\/edit$/);
  if (editMatch) {
    return { view: 'client-edit', id: decodeURIComponent(editMatch[1]) };
  }
  const detailMatch = clean.match(/^\/clients\/([^/]+)$/);
  if (detailMatch) {
    return { view: 'client-detail', id: decodeURIComponent(detailMatch[1]) };
  }
  return { view: 'not-found' };
}

function ClientHubShell() {
  const { showToast } = useToast();

  const [pathname, setPathname] = useState<string>(() => window.location.pathname);
  const route = useMemo(() => parsePathname(pathname), [pathname]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Directory query state
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ClientStatus | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<ClientCategory | 'All'>('All');
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [page, setPage] = useState(1);
  const limit = 10;

  // Directory & stats data
  const [clients, setClients] = useState<Client[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Detail / Edit record state
  const [activeClient, setActiveClient] = useState<Client | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // Form submission state
  const [submitting, setSubmitting] = useState(false);
  const [serverFieldErrors, setServerFieldErrors] = useState<Record<string, string>>({});

  // Delete modal state
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [deleting, setDeleting] = useState(false);

  const navigate = useCallback((nextPath: string) => {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, '', nextPath);
      setPathname(nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Debounce search input
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const data = await fetchDashboardStats();
      setStats(data);
    } catch (err) {
      console.error('Stats load failed:', err);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadClients = useCallback(async () => {
    setListLoading(true);
    setListError(null);
    try {
      const res = await fetchClients({
        search: debouncedSearch,
        status: statusFilter,
        category: categoryFilter,
        sort: sortField,
        order: sortOrder,
        page,
        limit,
      });
      setClients(res.data);
      setTotal(res.total);
      setTotalPages(res.totalPages);
      if (res.page !== page) {
        setPage(res.page);
      }
    } catch (err) {
      setListError(
        err instanceof Error ? err.message : 'Unable to load client directory',
      );
    } finally {
      setListLoading(false);
    }
  }, [debouncedSearch, statusFilter, categoryFilter, sortField, sortOrder, page, limit]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  useEffect(() => {
    void loadClients();
  }, [loadClients]);

  // Fetch active client when visiting detail or edit route
  const activeRouteClientId =
    route.view === 'client-detail' || route.view === 'client-edit' ? route.id : null;

  useEffect(() => {
    setServerFieldErrors({});
    if (!activeRouteClientId) {
      setActiveClient(null);
      setDetailError(null);
      return;
    }

    let cancelled = false;
    setDetailLoading(true);
    setDetailError(null);

    fetchClientById(activeRouteClientId)
      .then((data) => {
        if (!cancelled) {
          setActiveClient(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setActiveClient(null);
          setDetailError(
            err instanceof Error ? err.message : 'Client record not found',
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setDetailLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeRouteClientId]);

  const handleHeaderSearchChange = (value: string) => {
    setSearchInput(value);
  };

  const handleHeaderSearchSubmit = (value: string) => {
    setSearchInput(value);
    if (route.view !== 'dashboard' && route.view !== 'clients') {
      navigate('/clients');
    }
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('All');
    setCategoryFilter('All');
    setSortField('created_at');
    setSortOrder('desc');
    setPage(1);
  };

  const handleQuickFilterStatus = (status: ClientStatus | 'All') => {
    setStatusFilter(status);
    setPage(1);
  };

  const handleCreateClient = async (payload: ClientFormInput) => {
    setSubmitting(true);
    setServerFieldErrors({});
    try {
      const created = await createClient(payload);
      await Promise.all([loadStats(), loadClients()]);
      showToast({
        variant: 'success',
        title: 'Client added',
        description: `${created.first_name} ${created.last_name} was added to your directory.`,
      });
      navigate(`/clients/${created.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        setServerFieldErrors(err.fieldErrors);
      }
      showToast({
        variant: 'error',
        title: 'Could not save client',
        description: err instanceof Error ? err.message : 'Please check your input.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateClient = async (id: string, payload: ClientFormInput) => {
    setSubmitting(true);
    setServerFieldErrors({});
    try {
      const updated = await updateClient(id, payload);
      setActiveClient(updated);
      await Promise.all([loadStats(), loadClients()]);
      showToast({
        variant: 'success',
        title: 'Client updated',
        description: `Changes to ${updated.first_name} ${updated.last_name} have been saved.`,
      });
      navigate(`/clients/${updated.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        setServerFieldErrors(err.fieldErrors);
      }
      showToast({
        variant: 'error',
        title: 'Could not update client',
        description: err instanceof Error ? err.message : 'Please check your input.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!clientToDelete) return;
    setDeleting(true);
    const target = clientToDelete;
    try {
      await deleteClient(target.id);
      setClientToDelete(null);
      await Promise.all([loadStats(), loadClients()]);
      showToast({
        variant: 'success',
        title: 'Client deleted',
        description: `${target.first_name} ${target.last_name} was permanently removed.`,
      });
      if (
        (route.view === 'client-detail' || route.view === 'client-edit') &&
        route.id === target.id
      ) {
        navigate('/clients');
      }
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Delete failed',
        description: err instanceof Error ? err.message : 'Unable to delete client.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const activeNavSection: NavSection =
    route.view === 'dashboard'
      ? 'dashboard'
      : route.view === 'new-client'
        ? 'new-client'
        : route.view === 'settings'
          ? 'settings'
          : 'clients';

  const headerTitle =
    route.view === 'dashboard'
      ? 'Welcome back, Himanshu'
      : route.view === 'clients'
        ? 'All Clients'
        : route.view === 'new-client'
          ? 'Add Client'
          : route.view === 'client-detail'
            ? 'Client Details'
            : route.view === 'client-edit'
              ? 'Edit Client'
              : route.view === 'settings'
                ? 'Workspace Settings'
                : 'Page Not Found';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeNavSection}
        onNavigate={navigate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        totalClients={stats?.totalClients}
      />

      <div className="lg:pl-64 flex min-h-screen flex-col">
        <TopHeader
          searchValue={searchInput}
          onSearchChange={handleHeaderSearchChange}
          onSearchSubmit={handleHeaderSearchSubmit}
          onAddClient={() => navigate('/clients/new')}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          pageTitle={headerTitle}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {route.view === 'dashboard' && (
            <div className="space-y-6">
              <StatsCards
                stats={stats}
                loading={statsLoading}
                onQuickFilterStatus={handleQuickFilterStatus}
              />

              {listError && (
                <ErrorBanner message={listError} onRetry={() => void loadClients()} />
              )}

              <ClientDirectoryTable
                clients={clients}
                total={total}
                page={page}
                limit={limit}
                totalPages={totalPages}
                loading={listLoading}
                search={searchInput}
                statusFilter={statusFilter}
                categoryFilter={categoryFilter}
                sortField={sortField}
                sortOrder={sortOrder}
                onSearchChange={setSearchInput}
                onStatusFilterChange={(st) => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                onCategoryFilterChange={(cat) => {
                  setCategoryFilter(cat);
                  setPage(1);
                }}
                onSortChange={(field, order) => {
                  setSortField(field);
                  setSortOrder(order);
                  setPage(1);
                }}
                onPageChange={setPage}
                onClearFilters={handleClearFilters}
                onViewClient={(id) => navigate(`/clients/${id}`)}
                onEditClient={(id) => navigate(`/clients/${id}/edit`)}
                onDeleteClient={(client) => setClientToDelete(client)}
                onAddClient={() => navigate('/clients/new')}
              />
            </div>
          )}

          {route.view === 'clients' && (
            <div className="space-y-6">
              {listError && (
                <ErrorBanner message={listError} onRetry={() => void loadClients()} />
              )}

              <ClientDirectoryTable
                clients={clients}
                total={total}
                page={page}
                limit={limit}
                totalPages={totalPages}
                loading={listLoading}
                search={searchInput}
                statusFilter={statusFilter}
                categoryFilter={categoryFilter}
                sortField={sortField}
                sortOrder={sortOrder}
                onSearchChange={setSearchInput}
                onStatusFilterChange={(st) => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                onCategoryFilterChange={(cat) => {
                  setCategoryFilter(cat);
                  setPage(1);
                }}
                onSortChange={(field, order) => {
                  setSortField(field);
                  setSortOrder(order);
                  setPage(1);
                }}
                onPageChange={setPage}
                onClearFilters={handleClearFilters}
                onViewClient={(id) => navigate(`/clients/${id}`)}
                onEditClient={(id) => navigate(`/clients/${id}/edit`)}
                onDeleteClient={(client) => setClientToDelete(client)}
                onAddClient={() => navigate('/clients/new')}
              />
            </div>
          )}

          {route.view === 'new-client' && (
            <ClientForm
              mode="create"
              submitting={submitting}
              serverFieldErrors={serverFieldErrors}
              onSubmit={handleCreateClient}
              onCancel={() => navigate('/clients')}
            />
          )}

          {route.view === 'client-detail' && (
            <ClientDetailView
              client={activeClient}
              loading={detailLoading}
              error={detailError}
              onBack={() => navigate('/clients')}
              onEdit={(id) => navigate(`/clients/${id}/edit`)}
              onDelete={(client) => setClientToDelete(client)}
            />
          )}

          {route.view === 'client-edit' && (
            <>
              {detailLoading ? (
                <DetailPageSkeleton />
              ) : detailError || !activeClient ? (
                <ClientDetailView
                  client={null}
                  loading={false}
                  error={detailError}
                  onBack={() => navigate('/clients')}
                  onEdit={(id) => navigate(`/clients/${id}/edit`)}
                  onDelete={(client) => setClientToDelete(client)}
                />
              ) : (
                <ClientForm
                  mode="edit"
                  initialClient={activeClient}
                  submitting={submitting}
                  serverFieldErrors={serverFieldErrors}
                  onSubmit={(payload) => handleUpdateClient(activeClient.id, payload)}
                  onCancel={() => navigate(`/clients/${activeClient.id}`)}
                />
              )}
            </>
          )}

          {route.view === 'settings' && (
            <SettingsView
              stats={stats}
              onDataReset={async () => {
                await Promise.all([loadStats(), loadClients()]);
              }}
            />
          )}

          {route.view === 'not-found' && (
            <NotFoundView onBack={() => navigate('/')} />
          )}
        </main>
      </div>

      <DeleteClientModal
        client={clientToDelete}
        deleting={deleting}
        onCancel={() => {
          if (!deleting) setClientToDelete(null);
        }}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <ClientHubShell />
    </ToastProvider>
  );
}
