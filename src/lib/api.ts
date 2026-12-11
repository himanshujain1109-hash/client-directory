import type {
  Client,
  ClientFormInput,
  ClientListResponse,
  ClientQueryParams,
  DashboardStats,
} from '../types/client.ts';

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(message: string, status: number, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const message =
      (body && typeof body.error === 'string' && body.error) ||
      `Request failed with status ${res.status}`;
    const fieldErrors =
      body && body.errors && typeof body.errors === 'object' ? body.errors : undefined;
    throw new ApiError(message, res.status, fieldErrors);
  }

  return body as T;
}

export async function fetchClients(params: ClientQueryParams = {}): Promise<ClientListResponse> {
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.status && params.status !== 'All') qs.set('status', params.status);
  if (params.category && params.category !== 'All') qs.set('category', params.category);
  if (params.sort) qs.set('sort', params.sort);
  if (params.order) qs.set('order', params.order);
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));

  const queryStr = qs.toString();
  const res = await fetch(`/api/clients${queryStr ? `?${queryStr}` : ''}`);
  return handleResponse<ClientListResponse>(res);
}

export async function fetchClientById(id: string): Promise<Client> {
  const res = await fetch(`/api/clients/${encodeURIComponent(id)}`);
  const json = await handleResponse<{ data: Client }>(res);
  return json.data;
}

export async function createClient(payload: ClientFormInput): Promise<Client> {
  const res = await fetch('/api/clients', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await handleResponse<{ data: Client }>(res);
  return json.data;
}

export async function updateClient(id: string, payload: ClientFormInput): Promise<Client> {
  const res = await fetch(`/api/clients/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await handleResponse<{ data: Client }>(res);
  return json.data;
}

export async function deleteClient(id: string): Promise<void> {
  const res = await fetch(`/api/clients/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  await handleResponse<{ message: string }>(res);
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const res = await fetch('/api/stats');
  return handleResponse<DashboardStats>(res);
}

export async function resetDemoClients(): Promise<{ message: string }> {
  const res = await fetch('/api/demo/reset', { method: 'POST' });
  return handleResponse<{ message: string }>(res);
}
