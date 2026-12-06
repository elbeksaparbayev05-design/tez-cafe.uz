import { CustomerRecord, MessageThread, OrderItem, ReportDoc } from '../data/mockData';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';
export const ADMIN_TOKEN_KEY = 'oson_qafe_admin_token';

export interface AuthUser {
  id: string;
  username?: string;
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'customer';
}

export interface BackendOrder {
  id: string;
  dish: string;
  dishType?: OrderItem['dishType'];
  price?: number;
  total?: number;
  date: string;
  adminStatus?: 'Kutilmoqda' | 'Bajarildi';
  status?: string;
  customer: string;
  channel?: 'Onlayn' | 'Zalda';
  source?: string;
  tableOrAddress?: string;
}

export interface RestaurantSettings {
  cafeName: string;
  ownerEmail: string;
  autoAccept: boolean;
  soundAlert: boolean;
}

export function getStoredAdminToken(): string | null {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredAdminToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
    else localStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function requestJson<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getStoredAdminToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `HTTP ${res.status}`);
  }
  return data as T;
}

export function mapBackendOrder(o: BackendOrder): OrderItem {
  const statusValue: 'Kutilmoqda' | 'Bajarildi' =
    o.adminStatus === 'Bajarildi' || o.status === 'delivered' ? 'Bajarildi' : 'Kutilmoqda';
  return {
    id: o.id,
    dish: o.dish || 'Buyurtma',
    dishType: o.dishType || 'chicken-salad',
    price: Number(o.total ?? o.price ?? 0),
    date: o.date || 'Bugun',
    status: statusValue,
    customer: o.customer || 'Mijoz',
    channel: o.channel === 'Zalda' ? 'Zalda' : 'Onlayn',
    source: o.source || 'OsonQafeAdmin',
    tableOrAddress: o.tableOrAddress || 'Toshkent',
  };
}

export const adminApi = {
  // Auth
  login: (identifier: string, password: string) =>
    requestJson<{ token: string; user: AuthUser }>('/api/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),
  getMe: (overrideToken?: string) =>
    requestJson<{ user: AuthUser }>('/api/auth/me', {
      headers: overrideToken ? { Authorization: `Bearer ${overrideToken}` } : undefined,
    }),
  logout: () => requestJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  forgotPassword: (identifier: string) =>
    requestJson<{ ok: boolean; message: string; demoCode?: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier, role: 'admin' }),
    }),
  resetPassword: (payload: {
    identifier: string;
    code: string;
    newPassword: string;
    confirmPassword: string;
  }) =>
    requestJson<{ ok: boolean; message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ ...payload, role: 'admin' }),
    }),

  // Dashboard & Resources
  checkHealth: () => requestJson<{ ok: boolean }>('/api/health'),
  getOrders: async () => (await requestJson<BackendOrder[]>('/api/orders')).map(mapBackendOrder),
  createOrder: async (order: Omit<OrderItem, 'id' | 'date'>) =>
    mapBackendOrder(
      await requestJson<BackendOrder>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          ...order,
          adminStatus: order.status,
          source: order.source || 'OsonQafeAdmin',
        }),
      }),
    ),
  toggleOrderStatus: async (orderId: string, nextAdminStatus: 'Kutilmoqda' | 'Bajarildi') =>
    mapBackendOrder(
      await requestJson<BackendOrder>(`/api/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ adminStatus: nextAdminStatus }),
      }),
    ),
  getCustomers: () => requestJson<CustomerRecord[]>('/api/customers'),
  getMessages: () => requestJson<MessageThread[]>('/api/messages'),
  replyMessage: (threadId: string, text: string) =>
    requestJson<MessageThread>(`/api/messages/${encodeURIComponent(threadId)}/reply`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),
  markMessageRead: (threadId: string) =>
    requestJson<MessageThread>(`/api/messages/${encodeURIComponent(threadId)}/read`, {
      method: 'PATCH',
    }),
  getReports: () => requestJson<ReportDoc[]>('/api/reports'),
  createReport: (title: string, year: string) =>
    requestJson<ReportDoc>('/api/reports', {
      method: 'POST',
      body: JSON.stringify({ title, year }),
    }),
  getSettings: () => requestJson<RestaurantSettings>('/api/settings'),
  saveSettings: (settings: RestaurantSettings) =>
    requestJson<RestaurantSettings>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),
};
