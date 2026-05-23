const API_BASE = 'http://localhost:3000/api/v1/admin';

let adminSecret = localStorage.getItem('adminSecret') || '';

export function setAdminSecret(secret: string) {
  adminSecret = secret;
  localStorage.setItem('adminSecret', secret);
}

export function getAdminSecret(): string {
  return adminSecret;
}

export function clearAdminSecret() {
  adminSecret = '';
  localStorage.removeItem('adminSecret');
}

async function adminFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  headers.set('x-admin-secret', adminSecret);

  const response = await fetch(`${API_BASE}${path}`, { ...headers, ...options, headers });

  if (response.status === 401) {
    clearAdminSecret();
    window.location.reload();
    throw new Error('Unauthorized');
  }

  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(err.message || `Error ${response.status}`);
  }

  return response.json();
}

// --- API Methods ---

export interface DashboardStats {
  users: { total: number; free: number; personal: number; pro: number };
  requests: { today: number; month: number };
  tokens: number;
  revenue: { mrr: number; activeSubscriptions: number };
}

export interface UserListItem {
  id: string;
  email: string;
  plan: string;
  createdAt: string;
  totalRequests: number;
  subscription: { status: string; currentPeriodEnd: string; cancelAtPeriodEnd: boolean } | null;
}

export interface UserDetail extends UserListItem {
  updatedAt: string;
  todayRequests: number;
  recentActivity: { id: string; action: string; tokens: number; createdAt: string }[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Analytics {
  byAction: { action: string; count: number; tokens: number }[];
  daily: { date: string; requests: number; tokens: number }[];
}

export const api = {
  getStats: () => adminFetch<DashboardStats>('/stats'),

  getUsers: (page = 1, search = '') =>
    adminFetch<{ users: UserListItem[]; pagination: Pagination }>(
      `/users?page=${page}&limit=20&search=${encodeURIComponent(search)}`,
    ),

  getUserDetail: (id: string) => adminFetch<UserDetail>(`/users/${id}`),

  updateUserPlan: (id: string, plan: string) =>
    adminFetch(`/users/${id}/plan`, {
      method: 'PATCH',
      body: JSON.stringify({ plan }),
    }),

  deleteUser: (id: string) =>
    adminFetch(`/users/${id}`, { method: 'DELETE' }),

  getAnalytics: (days = 7) => adminFetch<Analytics>(`/analytics?days=${days}`),
};
