import {
  consumeHashAuthToken,
  createAuthApi,
  DEFAULT_API_BASE,
  getStoredToken,
  requestJson,
  setStoredToken,
  type AdminOrderItem,
  type AuthUser,
  type BackendDish,
  type BackendOrder,
  type CafeSettings,
  type CustomerRecord,
  type DashboardStats,
  type MessageThread,
  type ReportDoc,
} from '@oson-qafe/shared';

const API_BASE = import.meta.env.VITE_API_URL || DEFAULT_API_BASE;
export const ADMIN_TOKEN_KEY = 'oson_qafe_admin_token';

export type {
  AuthUser,
  BackendDish,
  BackendOrder,
  CafeSettings,
  DashboardStats,
};
export type RestaurantSettings = CafeSettings;

export function getStoredAdminToken(): string | null {
  return getStoredToken(ADMIN_TOKEN_KEY);
}

export function setStoredAdminToken(token: string | null): void {
  setStoredToken(ADMIN_TOKEN_KEY, token, false);
}

export function consumeAdminHashToken(): string | null {
  return consumeHashAuthToken();
}

const authApi = createAuthApi(API_BASE, getStoredAdminToken);

function adminFetch<T>(path: string, options?: RequestInit, overrideToken?: string | null): Promise<T> {
  return requestJson<T>(
    API_BASE,
    path,
    options,
    overrideToken !== undefined ? overrideToken : getStoredAdminToken(),
  );
}

export function mapBackendOrder(o: BackendOrder): AdminOrderItem {
  const statusValue: 'Kutilmoqda' | 'Bajarildi' =
    o.adminStatus === 'Bajarildi' || o.status === 'delivered' ? 'Bajarildi' : 'Kutilmoqda';
  const orderStatus =
    o.status === 'confirmed' ||
    o.status === 'preparing' ||
    o.status === 'on_the_way' ||
    o.status === 'delivered'
      ? o.status
      : statusValue === 'Bajarildi'
        ? 'delivered'
        : 'preparing';

  return {
    id: o.id,
    dish: o.dish || 'Buyurtma',
    dishType: o.dishType || 'chicken-salad',
    price: Number(o.total ?? o.price ?? 0),
    date: o.date || 'Bugun',
    status: statusValue,
    orderStatus,
    customer: o.customer || 'Mijoz',
    channel: o.channel === 'Zalda' ? 'Zalda' : 'Onlayn',
    source: o.source || 'OsonQafeAdmin',
    tableOrAddress: o.tableOrAddress || 'Toshkent',
  };
}

export interface DishPayload {
  name: string;
  category: string;
  price: number;
  prepTime?: string;
  calories?: string;
  description: string;
  image?: string;
  webImage?: string;
  ingredients?: string[];
  isPopular?: boolean;
  isRecommended?: boolean;
  available?: boolean;
}

export const adminApi = {
  // Auth
  login: authApi.adminLogin,
  getMe: (overrideToken?: string) => authApi.getMe(overrideToken),
  logout: () => authApi.logout(),
  forgotPassword: (identifier: string) => authApi.forgotPassword(identifier, 'admin'),
  resetPassword: (payload: {
    identifier: string;
    code: string;
    newPassword: string;
    confirmPassword: string;
  }) => authApi.resetPassword({ ...payload, role: 'admin' }),

  // Dashboard & Resources
  checkHealth: () => adminFetch<{ ok: boolean }>('/api/health'),
  getDashboard: () => adminFetch<DashboardStats>('/api/dashboard'),

  getDishes: () => adminFetch<BackendDish[]>('/api/dishes'),
  createDish: (payload: DishPayload) =>
    adminFetch<BackendDish>('/api/dishes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateDish: (dishId: string, payload: Partial<DishPayload>) =>
    adminFetch<BackendDish>(`/api/dishes/${encodeURIComponent(dishId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getOrders: async () => (await adminFetch<BackendOrder[]>('/api/orders')).map(mapBackendOrder),
  createOrder: async (order: Omit<AdminOrderItem, 'id' | 'date' | 'orderStatus'>) =>
    mapBackendOrder(
      await adminFetch<BackendOrder>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          ...order,
          adminStatus: order.status,
          status: order.status === 'Bajarildi' ? 'delivered' : 'preparing',
          source: order.source || 'OsonQafeAdmin',
        }),
      }),
    ),
  toggleOrderStatus: async (orderId: string, nextAdminStatus: 'Kutilmoqda' | 'Bajarildi') =>
    mapBackendOrder(
      await adminFetch<BackendOrder>(`/api/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ adminStatus: nextAdminStatus }),
      }),
    ),

  getCustomers: () => adminFetch<CustomerRecord[]>('/api/customers'),
  getMessages: () => adminFetch<MessageThread[]>('/api/messages'),
  replyMessage: (threadId: string, text: string) =>
    adminFetch<MessageThread>(`/api/messages/${encodeURIComponent(threadId)}/reply`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),
  markMessageRead: (threadId: string) =>
    adminFetch<MessageThread>(`/api/messages/${encodeURIComponent(threadId)}/read`, {
      method: 'PATCH',
    }),
  getReports: () => adminFetch<ReportDoc[]>('/api/reports'),
  createReport: (title: string, year: string, totalRevenue?: string, ordersCount?: number) =>
    adminFetch<ReportDoc>('/api/reports', {
      method: 'POST',
      body: JSON.stringify({ title, year, totalRevenue, ordersCount }),
    }),
  getSettings: () => adminFetch<CafeSettings>('/api/settings'),
  saveSettings: (settings: CafeSettings) =>
    adminFetch<CafeSettings>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),
};
