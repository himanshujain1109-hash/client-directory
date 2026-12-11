export const CLIENT_CATEGORIES = [
  'Individual',
  'Startup',
  'Small Business',
  'Enterprise',
  'Other',
] as const;

export type ClientCategory = (typeof CLIENT_CATEGORIES)[number];

export const CLIENT_STATUSES = ['Active', 'Inactive', 'Prospect'] as const;

export type ClientStatus = (typeof CLIENT_STATUSES)[number];

export interface Client {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company_name: string;
  job_title: string | null;
  industry: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  postal_code: string | null;
  category: ClientCategory;
  status: ClientStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClientFormInput {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company_name: string;
  job_title?: string | null;
  industry?: string | null;
  website?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  postal_code?: string | null;
  category: ClientCategory;
  status: ClientStatus;
  notes?: string | null;
}

export interface ClientListResponse {
  data: Client[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  storageMode: 'supabase' | 'demo-local';
}

export interface DashboardStats {
  totalClients: number;
  activeClients: number;
  inactiveClients: number;
  prospectClients: number;
  recentlyAddedClients: number;
  categoryBreakdown: Record<ClientCategory, number>;
  storageMode: 'supabase' | 'demo-local';
  isVercelEphemeral?: boolean;
}

export type SortField =
  | 'created_at'
  | 'updated_at'
  | 'first_name'
  | 'last_name'
  | 'company_name'
  | 'category'
  | 'status';

export type SortOrder = 'asc' | 'desc';

export interface ClientQueryParams {
  search?: string;
  status?: ClientStatus | 'All';
  category?: ClientCategory | 'All';
  sort?: SortField;
  order?: SortOrder;
  page?: number;
  limit?: number;
}
