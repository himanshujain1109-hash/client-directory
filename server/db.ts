import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { randomUUID } from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import type { ValidatedClientPayload } from '../src/lib/validations.ts';
import {
  CLIENT_CATEGORIES,
  type Client,
  type ClientCategory,
  type ClientListResponse,
  type ClientQueryParams,
  type DashboardStats,
  type SortField,
  type SortOrder,
} from '../src/types/client.ts';
import { INITIAL_SEED_CLIENTS } from './seedData.ts';

const isVercel = Boolean(process.env.VERCEL);
const DATA_DIR = isVercel
  ? path.join(os.tmpdir(), 'clienthub-data')
  : path.resolve(process.cwd(), 'server', 'data');
const DATA_FILE = path.join(DATA_DIR, 'clients.json');

let supabaseAdmin: SupabaseClient | null = null;
let supabaseInitAttempted = false;

function resolveSupabaseConfig() {
  const url =
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL;
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  return { url, serviceKey };
}

export function getStorageMode(): 'supabase' | 'demo-local' {
  const { url, serviceKey } = resolveSupabaseConfig();
  return url && serviceKey ? 'supabase' : 'demo-local';
}

export function getSupabaseEnvStatus() {
  const { url, serviceKey } = resolveSupabaseConfig();
  return {
    hasUrl: Boolean(url),
    hasKey: Boolean(serviceKey),
  };
}

export function isVercelEphemeralMode(): boolean {
  return isVercel && getStorageMode() === 'demo-local';
}

function getSupabaseAdmin(): SupabaseClient | null {
  if (supabaseInitAttempted) return supabaseAdmin;
  supabaseInitAttempted = true;

  const { url, serviceKey } = resolveSupabaseConfig();

  if (url && serviceKey) {
    supabaseAdmin = createClient(url, serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return supabaseAdmin;
}

function ensureLocalStore(): Client[] {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(INITIAL_SEED_CLIENTS, null, 2), 'utf8');
    return [...INITIAL_SEED_CLIENTS];
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as Client[];
    }
  } catch (err) {
    console.error('Failed to read local client store, re-seeding:', err);
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(INITIAL_SEED_CLIENTS, null, 2), 'utf8');
  return [...INITIAL_SEED_CLIENTS];
}

function writeLocalStore(clients: Client[]): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(clients, null, 2), 'utf8');
  fs.renameSync(tmpFile, DATA_FILE);
}

export class DuplicateEmailError extends Error {
  constructor(message = 'A client with this email address already exists') {
    super(message);
    this.name = 'DuplicateEmailError';
  }
}

export class ClientNotFoundError extends Error {
  constructor(message = 'Client record not found') {
    super(message);
    this.name = 'ClientNotFoundError';
  }
}

function sanitizePostgrestSearch(input: string): string {
  return input.replace(/[,()*%_"\\]/g, ' ').trim();
}

function sortClientsList(clients: Client[], sort: SortField, order: SortOrder): Client[] {
  const dir = order === 'asc' ? 1 : -1;
  return [...clients].sort((a, b) => {
    const valA = String(a[sort] ?? '').toLowerCase();
    const valB = String(b[sort] ?? '').toLowerCase();
    if (valA < valB) return -1 * dir;
    if (valA > valB) return 1 * dir;
    return 0;
  });
}

export async function listClients(params: ClientQueryParams): Promise<ClientListResponse> {
  const search = (params.search ?? '').trim();
  const status = params.status && params.status !== 'All' ? params.status : undefined;
  const category = params.category && params.category !== 'All' ? params.category : undefined;
  const sort: SortField = params.sort ?? 'created_at';
  const order: SortOrder = params.order ?? 'desc';
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(100, Math.max(1, params.limit ?? 10));
  const storageMode = getStorageMode();

  const sb = getSupabaseAdmin();
  if (sb) {
    let query = sb.from('clients').select('*', { count: 'exact' });

    if (status) {
      query = query.eq('status', status);
    }
    if (category) {
      query = query.eq('category', category);
    }
    if (search) {
      const safeSearch = sanitizePostgrestSearch(search);
      if (safeSearch) {
        const pattern = `%${safeSearch}%`;
        const parts = safeSearch.split(/\s+/).filter(Boolean);
        if (parts.length >= 2) {
          const first = parts[0];
          const rest = parts.slice(1).join(' ');
          query = query.or(
            `first_name.ilike.${pattern},last_name.ilike.${pattern},email.ilike.${pattern},company_name.ilike.${pattern},phone.ilike.${pattern},and(first_name.ilike.%${first}%,last_name.ilike.%${rest}%)`,
          );
        } else {
          query = query.or(
            `first_name.ilike.${pattern},last_name.ilike.${pattern},email.ilike.${pattern},company_name.ilike.${pattern},phone.ilike.${pattern}`,
          );
        }
      }
    }

    query = query.order(sort, { ascending: order === 'asc' });

    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    const { data, error, count } = await query;
    if (error) {
      console.error('Supabase listClients failed:', error);
      throw new Error('Failed to load clients from database');
    }

    const total = count ?? 0;
    return {
      data: (data ?? []) as Client[],
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      storageMode,
    };
  }

  let items = ensureLocalStore();

  if (status) {
    items = items.filter((c) => c.status === status);
  }
  if (category) {
    items = items.filter((c) => c.category === category);
  }
  if (search) {
    const q = search.toLowerCase();
    const digitsOnly = q.replace(/\D/g, '');
    items = items.filter((c) => {
      const fullName = `${c.first_name} ${c.last_name}`.toLowerCase();
      const phoneDigits = c.phone.replace(/\D/g, '');
      return (
        c.first_name.toLowerCase().includes(q) ||
        c.last_name.toLowerCase().includes(q) ||
        fullName.includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.company_name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (digitsOnly.length >= 3 && phoneDigits.includes(digitsOnly))
      );
    });
  }

  const sorted = sortClientsList(items, sort, order);
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const clampedPage = Math.min(page, totalPages);
  const start = (clampedPage - 1) * limit;
  const paged = sorted.slice(start, start + limit);

  return {
    data: paged,
    total,
    page: clampedPage,
    limit,
    totalPages,
    storageMode,
  };
}

export async function getClientById(id: string): Promise<Client> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb.from('clients').select('*').eq('id', id).maybeSingle();
    if (error) {
      console.error('Supabase getClientById failed:', error);
      throw new Error('Failed to load client details');
    }
    if (!data) {
      throw new ClientNotFoundError();
    }
    return data as Client;
  }

  const clients = ensureLocalStore();
  const found = clients.find((c) => c.id === id);
  if (!found) {
    throw new ClientNotFoundError();
  }
  return found;
}

export async function createClientRecord(payload: ValidatedClientPayload): Promise<Client> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data: existing, error: lookupError } = await sb
      .from('clients')
      .select('id')
      .ilike('email', payload.email)
      .maybeSingle();

    if (lookupError) {
      console.error('Supabase duplicate email check failed:', lookupError);
      throw new Error('Failed to verify email uniqueness');
    }
    if (existing) {
      throw new DuplicateEmailError();
    }

    const { data, error } = await sb.from('clients').insert(payload).select('*').single();
    if (error) {
      if (error.code === '23505') {
        throw new DuplicateEmailError();
      }
      console.error('Supabase createClientRecord failed:', error);
      throw new Error('Failed to create client record');
    }
    return data as Client;
  }

  const clients = ensureLocalStore();
  const duplicate = clients.find(
    (c) => c.email.toLowerCase() === payload.email.toLowerCase(),
  );
  if (duplicate) {
    throw new DuplicateEmailError();
  }

  const now = new Date().toISOString();
  const created: Client = {
    id: randomUUID(),
    first_name: payload.first_name,
    last_name: payload.last_name,
    email: payload.email,
    phone: payload.phone,
    company_name: payload.company_name,
    job_title: payload.job_title ?? null,
    industry: payload.industry ?? null,
    website: payload.website ?? null,
    address: payload.address ?? null,
    city: payload.city ?? null,
    state: payload.state ?? null,
    country: payload.country ?? null,
    postal_code: payload.postal_code ?? null,
    category: payload.category,
    status: payload.status,
    notes: payload.notes ?? null,
    created_at: now,
    updated_at: now,
  };

  clients.unshift(created);
  writeLocalStore(clients);
  return created;
}

export async function updateClientRecord(
  id: string,
  payload: ValidatedClientPayload,
): Promise<Client> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data: existingTarget, error: targetError } = await sb
      .from('clients')
      .select('id')
      .eq('id', id)
      .maybeSingle();

    if (targetError) {
      console.error('Supabase target lookup failed:', targetError);
      throw new Error('Failed to locate client record');
    }
    if (!existingTarget) {
      throw new ClientNotFoundError();
    }

    const { data: dupEmail, error: dupError } = await sb
      .from('clients')
      .select('id')
      .ilike('email', payload.email)
      .neq('id', id)
      .maybeSingle();

    if (dupError) {
      console.error('Supabase duplicate email check failed:', dupError);
      throw new Error('Failed to verify email uniqueness');
    }
    if (dupEmail) {
      throw new DuplicateEmailError();
    }

    const { data, error } = await sb
      .from('clients')
      .update({
        ...payload,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new DuplicateEmailError();
      }
      console.error('Supabase updateClientRecord failed:', error);
      throw new Error('Failed to update client record');
    }
    return data as Client;
  }

  const clients = ensureLocalStore();
  const index = clients.findIndex((c) => c.id === id);
  if (index === -1) {
    throw new ClientNotFoundError();
  }

  const duplicate = clients.find(
    (c) => c.id !== id && c.email.toLowerCase() === payload.email.toLowerCase(),
  );
  if (duplicate) {
    throw new DuplicateEmailError();
  }

  const current = clients[index];
  const updated: Client = {
    ...current,
    first_name: payload.first_name,
    last_name: payload.last_name,
    email: payload.email,
    phone: payload.phone,
    company_name: payload.company_name,
    job_title: payload.job_title ?? null,
    industry: payload.industry ?? null,
    website: payload.website ?? null,
    address: payload.address ?? null,
    city: payload.city ?? null,
    state: payload.state ?? null,
    country: payload.country ?? null,
    postal_code: payload.postal_code ?? null,
    category: payload.category,
    status: payload.status,
    notes: payload.notes ?? null,
    updated_at: new Date().toISOString(),
  };

  clients[index] = updated;
  writeLocalStore(clients);
  return updated;
}

export async function deleteClientRecord(id: string): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb.from('clients').delete().eq('id', id).select('id');
    if (error) {
      console.error('Supabase deleteClientRecord failed:', error);
      throw new Error('Failed to delete client record');
    }
    if (!data || data.length === 0) {
      throw new ClientNotFoundError();
    }
    return;
  }

  const clients = ensureLocalStore();
  const index = clients.findIndex((c) => c.id === id);
  if (index === -1) {
    throw new ClientNotFoundError();
  }
  clients.splice(index, 1);
  writeLocalStore(clients);
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const storageMode = getStorageMode();
  const sevenDaysAgoMs = Date.now() - 7 * 24 * 60 * 60 * 1000;

  let allClients: Pick<Client, 'status' | 'category' | 'created_at'>[] = [];
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb.from('clients').select('status, category, created_at');
    if (error) {
      console.error('Supabase getDashboardStats failed:', error);
      throw new Error('Failed to compute dashboard statistics');
    }
    allClients = (data ?? []) as Pick<Client, 'status' | 'category' | 'created_at'>[];
  } else {
    allClients = ensureLocalStore();
  }

  const categoryBreakdown = CLIENT_CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat] = 0;
      return acc;
    },
    {} as Record<ClientCategory, number>,
  );

  let activeClients = 0;
  let inactiveClients = 0;
  let prospectClients = 0;
  let recentlyAddedClients = 0;

  for (const client of allClients) {
    if (client.status === 'Active') activeClients += 1;
    else if (client.status === 'Inactive') inactiveClients += 1;
    else if (client.status === 'Prospect') prospectClients += 1;

    if (client.category in categoryBreakdown) {
      categoryBreakdown[client.category] += 1;
    }

    const createdMs = Date.parse(client.created_at);
    if (!Number.isNaN(createdMs) && createdMs >= sevenDaysAgoMs) {
      recentlyAddedClients += 1;
    }
  }

  return {
    totalClients: allClients.length,
    activeClients,
    inactiveClients,
    prospectClients,
    recentlyAddedClients,
    categoryBreakdown,
    storageMode,
    isVercelEphemeral: isVercelEphemeralMode(),
  };
}

export async function resetDemoSeedData(): Promise<void> {
  if (getStorageMode() === 'supabase') {
    throw new Error('Demo reset is disabled when connected to Supabase PostgreSQL');
  }
  writeLocalStore([...INITIAL_SEED_CLIENTS]);
}
