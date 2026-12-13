import {
  createAuthApi,
  DEFAULT_API_BASE,
  requestJson,
  type BackendDish,
  type BackendOrder,
  type CartItem,
  type CategoryId,
  type Dish,
  type Order,
  type OrderStatus,
  type UserSession,
} from '@oson-qafe/shared';

const API_BASE = import.meta.env.VITE_API_URL || DEFAULT_API_BASE;

const authApi = createAuthApi(API_BASE);

function mapBackendDish(d: BackendDish): Dish {
  const cat = d.category.toLowerCase() as Exclude<CategoryId, 'all'>;
  return {
    id: d.webId || d.id,
    backendId: d.id,
    name: d.name,
    category: cat,
    price: Number(d.price),
    originalPrice: d.originalPrice ? Number(d.originalPrice) : undefined,
    rating: Number(d.rating ?? 4.8),
    reviewsCount: Number(d.reviewCount ?? 50),
    image: d.webImage || d.image,
    description: d.description,
    prepTime: d.prepTime || '15–20 daq',
    calories: d.calories || '500 kkal',
    ingredients: Array.isArray(d.ingredients) ? d.ingredients : [],
    extras: Array.isArray(d.extras) ? d.extras : [],
    nutrition: d.nutrition,
    isPopular: d.isPopular,
    isRecommended: d.isRecommended,
    available: d.available ?? true,
  };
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

  const total = Number(raw.total ?? raw.price ?? 0);
  const coverImage = raw.coverImage || '/images/cheese-burger.jpg';

  const items: CartItem[] =
    Array.isArray(raw.items) && raw.items.length > 0
      ? raw.items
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
      avatar: '/images/avatar-michael.jpg',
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

export const vebApi = {
  getDishes: async (): Promise<Dish[]> => {
    const raw = await requestJson<BackendDish[]>(API_BASE, '/api/dishes');
    return raw.filter((d) => d.available !== false).map(mapBackendDish);
  },

  placeQuickOrder: async (
    dish: Dish,
    customer: UserSession | null,
    token?: string | null,
    options?: {
      quantity?: number;
      selectedExtras?: { id: string; name: string; price: number }[];
      guestName?: string;
      guestAddress?: string;
      note?: string;
    },
  ): Promise<Order> => {
    const quantity = options?.quantity ?? 1;
    const selectedExtras = options?.selectedExtras ?? [];
    const extrasSum = selectedExtras.reduce((s, e) => s + e.price, 0);
    const unitTotal = Number((dish.price + extrasSum).toFixed(2));
    const total = Number((unitTotal * quantity).toFixed(2));
    const customerName = customer?.name || options?.guestName?.trim() || 'Mehmon mijoz';
    const addressText =
      customer?.address || options?.guestAddress?.trim() || "Amir Temur ko'chasi 108, Toshkent";

    const created = await requestJson<BackendOrder>(
      API_BASE,
      '/api/orders',
      {
        method: 'POST',
        body: JSON.stringify({
          dish: dish.name,
          price: total,
          total,
          subtotal: total,
          customer: customerName,
          customerEmail: customer?.email || 'veb@osonqafe.uz',
          channel: 'Onlayn',
          source: 'OsonQafeVeb',
          tableOrAddress: addressText,
          coverImage: dish.image,
          note: options?.note,
          items: [
            {
              cartItemId: `${dish.id}__${selectedExtras.map((e) => e.id).join('-')}`,
              dishId: dish.id,
              name: dish.name,
              category: dish.category,
              image: dish.image,
              basePrice: dish.price,
              selectedExtras,
              quantity,
              unitTotal,
            },
          ],
        }),
      },
      token,
    );

    return normalizeOrderFromBackend(created);
  },

  subscribeNewsletter: (email: string) =>
    requestJson<{ ok: boolean; already: boolean }>(API_BASE, '/api/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  // Role-based Auth from @oson-qafe/shared
  adminLogin: authApi.adminLogin,
  customerLogin: authApi.customerLogin,
  customerRegister: authApi.customerRegister,
  forgotPassword: authApi.forgotPassword,
  resetPassword: authApi.resetPassword,
  getMe: (token: string) => authApi.getMe(token),
  logout: (token: string) => authApi.logout(token),
};
