import type { Order, OrderStatus, UserProfile } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';
export const CUSTOMER_TOKEN_KEY = 'oson_qafe_auth_token';

export interface AuthUser {
  id: string;
  username?: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
  role: 'admin' | 'customer';
  createdAt?: string;
}

interface RawBackendOrder {
  id: string;
  dish?: string;
  price?: number;
  total?: number;
  coverImage?: string;
  items?: Order['items'];
  subtotal?: number;
  deliveryFee?: number;
  discount?: number;
  promoCode?: string;
  note?: string;
  address?: Order['address'];
  paymentMethodTitle?: string;
  status?: OrderStatus;
  adminStatus?: string;
  estimatedDelivery?: string;
  createdAt?: string;
  courier?: Order['courier'];
  timeline?: Order['timeline'];
  tableOrAddress?: string;
}

export function getStoredCustomerToken(): string | null {
  try {
    return localStorage.getItem(CUSTOMER_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredCustomerToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
    else localStorage.removeItem(CUSTOMER_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function requestJson<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getStoredCustomerToken();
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

export function normalizeOrderFromBackend(raw: RawBackendOrder): Order {
  const status: OrderStatus =
    raw.status === 'confirmed' ||
    raw.status === 'preparing' ||
    raw.status === 'on_the_way' ||
    raw.status === 'delivered'
      ? raw.status
      : raw.adminStatus === 'Bajarildi'
        ? 'delivered'
        : 'preparing';

  const total = Number(raw.total ?? raw.price ?? 12.7);
  const coverImage =
    raw.coverImage ||
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80';

  const items =
    Array.isArray(raw.items) && raw.items.length > 0
      ? raw.items
      : [
          {
            cartItemId: `sync-${raw.id}`,
            dishId: 'synced-dish',
            name: raw.dish || 'Oson Qafe buyurtmasi',
            category: 'Burger' as const,
            image: coverImage,
            basePrice: total,
            selectedExtras: [],
            quantity: 1,
            unitTotal: total,
          },
        ];

  return {
    id: raw.id,
    coverImage,
    items,
    subtotal: Number(raw.subtotal ?? total),
    deliveryFee: Number(raw.deliveryFee ?? 0),
    discount: Number(raw.discount ?? 0),
    total,
    promoCode: raw.promoCode,
    note: raw.note,
    address: raw.address || {
      id: 'addr-sync',
      label: 'Manzil',
      street: raw.tableOrAddress || 'Toshkent',
      cityZip: 'Toshkent',
      isDefault: true,
    },
    paymentMethodTitle: raw.paymentMethodTitle || 'Karta / Naqd',
    status,
    estimatedDelivery: raw.estimatedDelivery || '20-30 daq',
    createdAt: raw.createdAt || 'Bugun',
    courier: raw.courier || {
      name: 'John Doe',
      rating: 4.9,
      phone: '+998 (90) 891-33-42',
      vehicle: 'E-Skuter • OQ-408',
      avatar:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    },
    timeline:
      Array.isArray(raw.timeline) && raw.timeline.length > 0
        ? raw.timeline
        : [
            { status: 'confirmed', label: 'Buyurtma tasdiqlandi', time: 'Bugun', completed: true },
            {
              status: 'preparing',
              label: 'Taom tayyorlanmoqda',
              time: status !== 'confirmed' ? 'Jarayonda' : 'Kutilmoqda',
              completed: status !== 'confirmed',
            },
            {
              status: 'on_the_way',
              label: 'Yo‘lda',
              time: status === 'on_the_way' || status === 'delivered' ? 'Yo‘lda' : 'Kutilmoqda',
              completed: status === 'on_the_way' || status === 'delivered',
            },
            {
              status: 'delivered',
              label: 'Yetkazib berildi',
              time: status === 'delivered' ? 'Topshirildi' : 'Kutilmoqda',
              completed: status === 'delivered',
            },
          ],
  };
}

export const osonQafeApi = {
  // Orders
  getOrders: async () =>
    (await requestJson<RawBackendOrder[]>('/api/orders')).map(normalizeOrderFromBackend),
  createOrder: (order: Order, profile: UserProfile) =>
    requestJson<RawBackendOrder>('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        ...order,
        dish: order.items[0]?.name || 'Oson Qafe buyurtmasi',
        price: order.total,
        customer: profile.name,
        customerEmail: profile.email,
        channel: 'Onlayn',
        source: 'Oson qafe',
        adminStatus: order.status === 'delivered' ? 'Bajarildi' : 'Kutilmoqda',
      }),
    }),
  updateOrderStatus: (orderId: string, status: OrderStatus) =>
    requestJson<RawBackendOrder>(`/api/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  syncProfile: (profile: UserProfile) =>
    requestJson('/api/customers/auth', {
      method: 'POST',
      body: JSON.stringify({
        name: profile.name,
        email: profile.email,
      }),
    }),

  // Auth
  adminLogin: (identifier: string, password: string) =>
    requestJson<{ token: string; user: AuthUser }>('/api/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),
  customerLogin: (identifier: string, password: string) =>
    requestJson<{ token: string; user: AuthUser }>('/api/auth/customer/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),
  customerRegister: (payload: {
    name: string;
    phone: string;
    email: string;
    password: string;
    confirmPassword: string;
    acceptedTerms: boolean;
  }) =>
    requestJson<{ token: string; user: AuthUser }>('/api/auth/customer/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  forgotPassword: (identifier: string, role: 'admin' | 'customer') =>
    requestJson<{ ok: boolean; message: string; demoCode?: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier, role }),
    }),
  resetPassword: (payload: {
    identifier: string;
    code: string;
    newPassword: string;
    confirmPassword: string;
    role: 'admin' | 'customer';
  }) =>
    requestJson<{ ok: boolean; message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMe: (overrideToken?: string) =>
    requestJson<{ user: AuthUser }>('/api/auth/me', {
      headers: overrideToken ? { Authorization: `Bearer ${overrideToken}` } : undefined,
    }),
  logout: () => requestJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
};
