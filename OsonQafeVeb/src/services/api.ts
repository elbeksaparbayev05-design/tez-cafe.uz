import type { CategoryId, Dish, UserSession } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

interface BackendDish {
  id: string;
  webId?: string;
  name: string;
  category: string;
  price: number;
  rating?: number;
  reviewCount?: number;
  image: string;
  webImage?: string;
  description: string;
  prepTime?: string;
  calories?: string;
  ingredients?: string[];
  isPopular?: boolean;
  available?: boolean;
}

export interface AuthResponse {
  token: string;
  user: UserSession;
}

async function requestJson<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Xatolik yuz berdi (${res.status})`);
  }
  return data as T;
}

export const vebApi = {
  getDishes: async (): Promise<Dish[]> => {
    const raw = await requestJson<BackendDish[]>('/api/dishes');
    return raw
      .filter((d) => d.available !== false)
      .map((d) => {
        const cat = d.category.toLowerCase() as Exclude<CategoryId, 'all'>;
        return {
          id: d.webId || d.id,
          name: d.name,
          category: cat,
          price: Number(d.price),
          rating: Number(d.rating ?? 4.8),
          reviewsCount: Number(d.reviewCount ?? 50),
          image: d.webImage || d.image,
          description: d.description,
          prepTime: d.prepTime || '15–20 daq',
          calories: d.calories || '500 kkal',
          ingredients: d.ingredients || [],
          isPopular: d.isPopular,
        };
      });
  },
  placeQuickOrder: (
    dish: Dish,
    customer: UserSession | null,
    token?: string | null,
    guestName?: string,
    guestAddress?: string,
  ) =>
    requestJson<{ id: string }>('/api/orders', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: JSON.stringify({
        dish: dish.name,
        price: dish.price,
        total: dish.price,
        subtotal: dish.price,
        customer: customer?.name || guestName || 'Veb-sayt mijozi',
        customerEmail: customer?.email || 'veb@osonqafe.uz',
        channel: 'Onlayn',
        source: 'OsonQafeVeb',
        tableOrAddress: customer?.address || guestAddress || "Amir Temur ko'chasi 108, Toshkent",
        coverImage: dish.image,
        items: [
          {
            cartItemId: `${dish.id}__web`,
            dishId: dish.id,
            name: dish.name,
            category: dish.category,
            image: dish.image,
            basePrice: dish.price,
            selectedExtras: [],
            quantity: 1,
            unitTotal: dish.price,
          },
        ],
      }),
    }),
  subscribeNewsletter: (email: string) =>
    requestJson<{ ok: boolean; already: boolean }>('/api/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  // Role-based Auth
  adminLogin: (identifier: string, password: string) =>
    requestJson<AuthResponse>('/api/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),
  customerLogin: (identifier: string, password: string) =>
    requestJson<AuthResponse>('/api/auth/customer/login', {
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
    address?: string;
  }) =>
    requestJson<AuthResponse>('/api/auth/customer/register', {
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
  getMe: (token: string) =>
    requestJson<{ user: UserSession }>('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    }),
  logout: (token: string) =>
    requestJson<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }),
};
