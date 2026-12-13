import {
  consumeHashAuthToken,
  createAuthApi,
  DEFAULT_API_BASE,
  getStoredToken,
  requestJson,
  setStoredToken,
  type AuthUser,
  type BackendDish,
  type BackendOrder,
  type DishCategoryName,
  type OrderStatus,
} from '@oson-qafe/shared';
import type { Dish, Order, UserProfile } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || DEFAULT_API_BASE;
export const CUSTOMER_TOKEN_KEY = 'oson_qafe_auth_token';

export type { AuthUser };

const CATEGORY_MAP: Record<string, DishCategoryName> = {
  burger: 'Burger',
  pizza: 'Pizza',
  pasta: 'Pasta',
  salad: 'Salad',
  desserts: 'Desserts',
  drinks: 'Drinks',
};

function normalizeCategory(raw: string): DishCategoryName {
  return CATEGORY_MAP[raw.trim().toLowerCase()] ?? 'Burger';
}

function mapBackendDish(d: BackendDish): Dish {
  return {
    id: d.id,
    name: d.name,
    description: d.description || 'Oson Qafe maxsus taomi.',
    category: normalizeCategory(d.category),
    price: Number(d.price),
    originalPrice: d.originalPrice ? Number(d.originalPrice) : undefined,
    rating: Number(d.rating ?? 4.8),
    reviewCount: Number(d.reviewCount ?? 50),
    prepTime: d.prepTime || '15-20 daq',
    image: d.image || d.webImage || '/image.png',
    isPopular: d.isPopular ?? true,
    isRecommended: d.isRecommended,
    ingredients: Array.isArray(d.ingredients) ? d.ingredients : [],
    extras: Array.isArray(d.extras) ? d.extras : [],
    nutrition: d.nutrition ?? {
      calories: 500,
      protein: '24g',
      carbs: '45g',
      fat: '20g',
    },
  };
}

export function getStoredCustomerToken(): string | null {
  return getStoredToken(CUSTOMER_TOKEN_KEY);
}

export function setStoredCustomerToken(token: string | null): void {
  setStoredToken(CUSTOMER_TOKEN_KEY, token, false);
}

export function consumeCustomerHashToken(): string | null {
  return consumeHashAuthToken();
}

const authApi = createAuthApi(API_BASE, getStoredCustomerToken);

function customerFetch<T>(path: string, options?: RequestInit, overrideToken?: string | null): Promise<T> {
  return requestJson<T>(
    API_BASE,
    path,
    options,
    overrideToken !== undefined ? overrideToken : getStoredCustomerToken(),
  );
}

export function normalizeOrderFromBackend(raw: BackendOrder): Order {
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

  const items: Order['items'] =
    Array.isArray(raw.items) && raw.items.length > 0
      ? raw.items.map((item) => ({
          ...item,
          category: normalizeCategory(String(item.category)),
        }))
      : [
          {
            cartItemId: `sync-${raw.id}`,
            dishId: 'synced-dish',
            name: raw.dish || 'Oson Qafe buyurtmasi',
            category: 'Burger',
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
  // Dishes
  getDishes: async (): Promise<Dish[]> => {
    const raw = await customerFetch<BackendDish[]>('/api/dishes');
    return raw.filter((d) => d.available !== false).map(mapBackendDish);
  },

  // Orders
  createOrder: async (order: Order, profile: UserProfile): Promise<Order> => {
    const created = await customerFetch<BackendOrder>('/api/orders', {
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
    });
    return normalizeOrderFromBackend(created);
  },
  updateOrderStatus: async (orderId: string, status: OrderStatus): Promise<Order> => {
    const updated = await customerFetch<BackendOrder>(
      `/api/orders/${encodeURIComponent(orderId)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
    );
    return normalizeOrderFromBackend(updated);
  },
  syncProfile: (profile: UserProfile, address?: string) =>
    customerFetch('/api/customers/auth', {
      method: 'POST',
      body: JSON.stringify({
        name: profile.name,
        email: profile.email,
        ...(address ? { address } : {}),
      }),
    }),

  // Auth
  adminLogin: authApi.adminLogin,
  customerLogin: authApi.customerLogin,
  customerRegister: authApi.customerRegister,
  forgotPassword: authApi.forgotPassword,
  resetPassword: authApi.resetPassword,
  getMe: (overrideToken?: string) => authApi.getMe(overrideToken),
  logout: () => authApi.logout(),
};
