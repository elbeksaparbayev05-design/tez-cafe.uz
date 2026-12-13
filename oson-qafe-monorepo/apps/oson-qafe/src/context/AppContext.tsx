import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_ADDRESSES,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_ORDERS,
  DEFAULT_PAYMENT_METHODS,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  DISHES,
  PROMO_OFFERS,
  SHOP_INFO,
} from '../data/mockData';
import type {
  Address,
  AppNotification,
  AppSettings,
  CartItem,
  Dish,
  DishExtra,
  Order,
  OrderStatus,
  PageRoute,
  PaymentMethod,
  PromoOffer,
  ToastMessage,
  UserProfile,
} from '../types';
import { calculateCartPricing, formatCurrentTime, generateOrderId } from '../utils/format';
import { loadFromStorage, saveToStorage } from '../utils/storage';
import {
  type AuthUser,
  consumeCustomerHashToken,
  getStoredCustomerToken,
  osonQafeApi,
  setStoredCustomerToken,
} from '../services/api';

interface NavigateParams {
  dishId?: string;
  orderId?: string;
  searchQuery?: string;
}

interface AppContextValue {
  route: PageRoute;
  selectedDishId: string;
  selectedOrderId: string;
  searchInitialQuery: string;
  setSearchInitialQuery: (q: string) => void;
  navigate: (nextRoute: PageRoute, params?: NavigateParams) => void;
  goBack: () => void;

  // Catalog
  dishes: Dish[];

  // Cart & Promo
  cart: CartItem[];
  cartCount: number;
  orderNote: string;
  setOrderNote: (note: string) => void;
  activePromo: PromoOffer | null;
  pricing: ReturnType<typeof calculateCartPricing>;
  addToCart: (dish: Dish, quantity?: number, selectedExtras?: DishExtra[]) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeCartItem: (cartItemId: string) => void;
  clearCart: () => void;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  removePromoCode: () => void;

  // Favorites
  favoriteDishIds: string[];
  toggleFavoriteDish: (id: string) => void;

  // Orders & Tracking
  orders: Order[];
  lastConfirmedOrderId: string | null;
  placeOrder: (
    addressOrId: string | Address,
    paymentMethodId: string,
    contactName?: string,
    contactPhone?: string,
  ) => Promise<Order | null>;
  reorder: (order: Order) => void;
  advanceOrderStatus: (orderId: string) => Promise<void>;

  // Profile, Addresses, Payments, Settings, Notifications
  profile: UserProfile;
  updateProfile: (updates: Partial<UserProfile>) => void;
  addresses: Address[];
  selectedAddressId: string;
  setSelectedAddressId: (id: string) => void;
  addAddress: (address: Omit<Address, 'id'>) => void;
  upsertAddress: (label: string, street: string, cityZip?: string, instructions?: string) => Address;
  removeAddress: (id: string) => void;
  paymentMethods: PaymentMethod[];
  selectedPaymentMethodId: string;
  setSelectedPaymentMethodId: (id: string) => void;
  addPaymentMethod: (method: Omit<PaymentMethod, 'id'>) => void;
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => void;
  notifications: AppNotification[];
  unreadNotificationsCount: number;
  markAllNotificationsRead: () => void;
  isLoggedOut: boolean;
  logout: () => void;
  signBackIn: () => void;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  completeCustomerAuth: (user: AuthUser, token: string, toastMsg: string) => void;
  redirectAdminToPanel: (adminToken: string) => void;

  // Toasts
  toasts: ToastMessage[];
  showToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const INITIAL_CART: CartItem[] = [
  {
    cartItemId: 'dish-cheese-burger__',
    dishId: 'dish-cheese-burger',
    name: DISHES[0].name,
    category: DISHES[0].category,
    image: DISHES[0].image,
    basePrice: 8.99,
    selectedExtras: [],
    quantity: 1,
    unitTotal: 8.99,
  },
  {
    cartItemId: 'dish-margherita-pizza__',
    dishId: 'dish-margherita-pizza',
    name: DISHES[4].name,
    category: DISHES[4].category,
    image: DISHES[4].image,
    basePrice: 11.49,
    selectedExtras: [],
    quantity: 1,
    unitTotal: 11.49,
  },
];

const LEGACY_SEEDED_STREETS = new Set([
  '123 Main Street, 4B-xonadon',
  '480 Navoiy ko‘chasi, 5-qavat',
  '74 Bog‘ishamol ko‘chasi, 9A-xona',
]);

function loadInitialAddresses(): Address[] {
  const stored = loadFromStorage<Address[]>('addresses', DEFAULT_ADDRESSES);
  if (!Array.isArray(stored)) return [];
  return stored.filter((a) => !LEGACY_SEEDED_STREETS.has(a.street));
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [routeHistory, setRouteHistory] = useState<PageRoute[]>(['home']);
  const [selectedDishId, setSelectedDishId] = useState<string>('dish-cheese-burger');
  const [selectedOrderId, setSelectedOrderId] = useState<string>('#OQ12345678');
  const [searchInitialQuery, setSearchInitialQuery] = useState<string>('');
  const [dishes, setDishes] = useState<Dish[]>(DISHES);

  const [cart, setCart] = useState<CartItem[]>(() => loadFromStorage('cart', INITIAL_CART));
  const [orderNote, setOrderNote] = useState<string>(() => loadFromStorage('orderNote', ''));
  const [activePromo, setActivePromo] = useState<PromoOffer | null>(() =>
    loadFromStorage('activePromo', PROMO_OFFERS[0]),
  );

  const [favoriteDishIds, setFavoriteDishIds] = useState<string[]>(() =>
    loadFromStorage('favDishes', [
      'dish-cheese-burger',
      'dish-alfredo-pasta',
      'dish-strawberry-cheesecake',
    ]),
  );

  const [orders, setOrders] = useState<Order[]>(() => loadFromStorage('orders', DEFAULT_ORDERS));
  const [lastConfirmedOrderId, setLastConfirmedOrderId] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile>(() => loadFromStorage('profile', DEFAULT_PROFILE));
  const [addresses, setAddresses] = useState<Address[]>(loadInitialAddresses);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(() => {
    const initial = loadInitialAddresses();
    const savedId = loadFromStorage<string>('selectedAddressId', '');
    return initial.some((a) => a.id === savedId) ? savedId : (initial[0]?.id ?? '');
  });
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(() =>
    loadFromStorage('paymentMethods', DEFAULT_PAYMENT_METHODS),
  );
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<string>(() =>
    loadFromStorage('selectedPaymentMethodId', DEFAULT_PAYMENT_METHODS[0].id),
  );
  const [settings, setSettings] = useState<AppSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...loadFromStorage('settings', DEFAULT_SETTINGS),
  }));
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadFromStorage('notifications', DEFAULT_NOTIFICATIONS),
  );
  const [isLoggedOut, setIsLoggedOut] = useState<boolean>(false);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const route = routeHistory[routeHistory.length - 1] ?? 'home';

  useEffect(() => saveToStorage('cart', cart), [cart]);
  useEffect(() => saveToStorage('orderNote', orderNote), [orderNote]);
  useEffect(() => saveToStorage('activePromo', activePromo), [activePromo]);
  useEffect(() => saveToStorage('favDishes', favoriteDishIds), [favoriteDishIds]);
  useEffect(() => saveToStorage('orders', orders), [orders]);
  useEffect(() => saveToStorage('profile', profile), [profile]);
  useEffect(() => saveToStorage('addresses', addresses), [addresses]);
  useEffect(() => saveToStorage('selectedAddressId', selectedAddressId), [selectedAddressId]);
  useEffect(() => saveToStorage('paymentMethods', paymentMethods), [paymentMethods]);
  useEffect(() => saveToStorage('selectedPaymentMethodId', selectedPaymentMethodId), [selectedPaymentMethodId]);
  useEffect(() => saveToStorage('settings', settings), [settings]);
  useEffect(() => {
    const isDark = settings.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#080A0C' : '#FFFFFF');
    }
  }, [settings.theme]);
  useEffect(() => saveToStorage('notifications', notifications), [notifications]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, description, variant }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3200);
    },
    [dismissToast],
  );

  const navigate = useCallback((nextRoute: PageRoute, params?: NavigateParams) => {
    if (params?.dishId) setSelectedDishId(params.dishId);
    if (params?.orderId) setSelectedOrderId(params.orderId);
    if (params?.searchQuery !== undefined) setSearchInitialQuery(params.searchQuery);

    setRouteHistory((prev) => {
      const topLevelRoutes: PageRoute[] = ['home', 'search', 'orders', 'favorites', 'profile', 'offers'];
      if (topLevelRoutes.includes(nextRoute)) {
        return [nextRoute];
      }
      if (prev[prev.length - 1] === nextRoute) return prev;
      return [...prev.slice(-10), nextRoute];
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goBack = useCallback(() => {
    setRouteHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : ['home']));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Check #authToken= (redirected from landing page) or stored customer token on startup
  useEffect(() => {
    let active = true;
    const hashToken = consumeCustomerHashToken();
    const cameFromRedirect = Boolean(hashToken);
    let token = getStoredCustomerToken();
    if (hashToken) {
      token = hashToken;
      setStoredCustomerToken(hashToken);
    }
    if (!token) return;
    osonQafeApi
      .getMe(token)
      .then((res) => {
        if (!active) return;
        if (res.user.role === 'customer') {
          setProfile((prev) => ({
            ...prev,
            name: res.user.name,
            email: res.user.email,
            phone: res.user.phone || prev.phone,
          }));
          setIsLoggedOut(false);
          if (cameFromRedirect) {
            navigate('home');
            showToast(`Xush kelibsiz, ${res.user.name}!`);
          }
        }
      })
      .catch(() => {
        setStoredCustomerToken(null);
      });
    return () => {
      active = false;
    };
  }, [navigate, showToast]);

  // Load live dishes from backend (DISHES in mockData.ts serves as offline fallback)
  useEffect(() => {
    let active = true;
    osonQafeApi
      .getDishes()
      .then((remote) => {
        if (active && remote.length > 0) {
          setDishes(remote);
        }
      })
      .catch(() => {
        // Keep DISHES fallback when backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const pricing = useMemo(
    () =>
      calculateCartPricing(
        cart,
        SHOP_INFO.deliveryFee,
        SHOP_INFO.freeDeliveryOver,
        activePromo,
      ),
    [cart, activePromo],
  );

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const addToCart = useCallback(
    (dish: Dish, quantity = 1, selectedExtras: DishExtra[] = []) => {
      const sortedExtraIds = [...selectedExtras]
        .map((e) => e.id)
        .sort()
        .join('-');
      const cartItemId = `${dish.id}__${sortedExtraIds}`;
      const extrasTotal = selectedExtras.reduce((s, e) => s + e.price, 0);
      const unitTotal = Number((dish.price + extrasTotal).toFixed(2));

      setCart((prev) => {
        const existing = prev.find((i) => i.cartItemId === cartItemId);
        if (existing) {
          return prev.map((i) =>
            i.cartItemId === cartItemId ? { ...i, quantity: i.quantity + quantity } : i,
          );
        }
        return [
          ...prev,
          {
            cartItemId,
            dishId: dish.id,
            name: dish.name,
            category: dish.category,
            image: dish.image,
            basePrice: dish.price,
            selectedExtras,
            quantity,
            unitTotal,
          },
        ];
      });

      showToast(`${dish.name} savatchaga qo‘shildi`, `${quantity} × $${unitTotal.toFixed(2)}`);
    },
    [showToast],
  );

  const updateCartQuantity = useCallback((cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeCartItem = useCallback(
    (cartItemId: string) => {
      setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
      showToast('Taom savatchadan o‘chirildi', undefined, 'info');
    },
    [showToast],
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setOrderNote('');
  }, []);

  const applyPromoCode = useCallback(
    (code: string) => {
      const clean = code.trim().toUpperCase();
      const found = PROMO_OFFERS.find((o) => o.code === clean);
      if (!found) {
        return {
          ok: false,
          message: 'Promokod topilmadi. OSON20, WELCOME20, TASTY40 yoki FREE15 kodlarini sinab ko‘ring.',
        };
      }
      const currentSubtotal = cart.reduce((s, i) => s + i.unitTotal * i.quantity, 0);
      if (currentSubtotal > 0 && currentSubtotal < found.minOrder) {
        return {
          ok: false,
          message: `${found.code} kodini ochish uchun yana $${(found.minOrder - currentSubtotal).toFixed(2)} lik taom qo‘shing.`,
        };
      }
      setActivePromo(found);
      showToast(`${found.code} promokodi qo‘llanildi!`, `${found.title} — ${found.highlight}`);
      return { ok: true, message: `${found.code} qo‘llanildi!` };
    },
    [cart, showToast],
  );

  const removePromoCode = useCallback(() => {
    setActivePromo(null);
    showToast('Promokod olib tashlandi', undefined, 'info');
  }, [showToast]);

  const toggleFavoriteDish = useCallback(
    (id: string) => {
      const target = dishes.find((d) => d.id === id);
      setFavoriteDishIds((prev) => {
        const exists = prev.includes(id);
        showToast(
          exists ? 'Taom sevimlilardan olib tashlandi' : 'Taom sevimlilarga saqlandi',
          target?.name,
          exists ? 'info' : 'success',
        );
        return exists ? prev.filter((item) => item !== id) : [id, ...prev];
      });
    },
    [dishes, showToast],
  );

  const advanceOrderStatus = useCallback(
    async (orderId: string) => {
      const sequence: OrderStatus[] = ['confirmed', 'preparing', 'on_the_way', 'delivered'];
      const target = orders.find((o) => o.id === orderId);
      if (!target) return;
      const idx = sequence.indexOf(target.status);
      if (idx === -1 || idx >= sequence.length - 1) return;
      const nextStatus = sequence[idx + 1];

      const updatedOrder = await osonQafeApi.updateOrderStatus(orderId, nextStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updatedOrder : o)));
      showToast(`Buyurtma ${orderId} holati yangilandi`);
    },
    [orders, showToast],
  );

  const placeOrder = useCallback(
    async (
      addressOrId: string | Address,
      paymentMethodId: string,
      contactName?: string,
      contactPhone?: string,
    ): Promise<Order | null> => {
      if (cart.length === 0) return null;
      const addr =
        typeof addressOrId === 'string'
          ? (addresses.find((a) => a.id === addressOrId) ?? addresses[0])
          : addressOrId;
      if (!addr || !addr.street.trim()) {
        throw new Error('Iltimos, yetkazib berish manzilini kiriting.');
      }
      const pay = paymentMethods.find((p) => p.id === paymentMethodId) ?? paymentMethods[0];
      const newOrderId = generateOrderId();

      const customerProfile: UserProfile = {
        ...profile,
        name: contactName?.trim() || profile.name,
        phone: contactPhone?.trim() || profile.phone,
      };

      const draftOrder: Order = {
        id: newOrderId,
        coverImage: cart[0].image,
        items: [...cart],
        subtotal: pricing.subtotal,
        deliveryFee: pricing.deliveryFee,
        discount: pricing.discount,
        total: pricing.total,
        promoCode: activePromo?.code,
        note: orderNote || undefined,
        address: addr,
        paymentMethodTitle: pay.title,
        status: 'confirmed',
        estimatedDelivery: SHOP_INFO.deliveryTime,
        createdAt: `Bugun • ${formatCurrentTime()}`,
        courier: {
          name: 'John Doe',
          rating: 4.9,
          phone: '+998 (90) 891-33-42',
          vehicle: 'E-Skuter • OQ-408',
          avatar:
            'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
        },
        timeline: [
          { status: 'confirmed', label: 'Buyurtma tasdiqlandi', time: formatCurrentTime(), completed: true },
          { status: 'preparing', label: 'Taom tayyorlanmoqda', time: 'Kutilmoqda', completed: false },
          { status: 'on_the_way', label: 'Yo‘lda', time: 'Kutilmoqda', completed: false },
          { status: 'delivered', label: 'Yetkazib berildi', time: 'Kutilmoqda', completed: false },
        ],
      };

      const createdOrder = await osonQafeApi.createOrder(draftOrder, customerProfile);

      setOrders((prev) => [createdOrder, ...prev]);
      setLastConfirmedOrderId(createdOrder.id);
      setSelectedOrderId(createdOrder.id);
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: `Buyurtma ${createdOrder.id} tasdiqlandi`,
          message: `${SHOP_INFO.kitchenName} buyurtmangizni qabul qildi. Taxminiy vaqt: ${SHOP_INFO.deliveryTime}.`,
          time: 'Hozirgina',
          read: false,
          type: 'order',
        },
        ...prev,
      ]);
      clearCart();
      setActivePromo(null);
      return createdOrder;
    },
    [cart, addresses, paymentMethods, pricing, activePromo, orderNote, clearCart, profile],
  );

  const reorder = useCallback(
    (order: Order) => {
      setCart(
        order.items.map((item) => ({
          ...item,
          cartItemId: `${item.dishId}__reorder_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        })),
      );
      showToast('Buyurtma savatchaga qo‘shildi', 'Taomlar rasmiylashtirishga tayyor');
      navigate('cart');
    },
    [navigate, showToast],
  );

  const updateProfile = useCallback(
    (updates: Partial<UserProfile>) => {
      const next = { ...profile, ...updates };
      setProfile(next);
      void osonQafeApi
        .syncProfile(next)
        .then(() => {
          showToast('Profil yangilandi');
        })
        .catch((err) => {
          showToast(
            'Profil mahalliy xotiraga saqlandi, serverga yozilmadi',
            err instanceof Error ? err.message : undefined,
            'warning',
          );
        });
    },
    [profile, showToast],
  );

  const addAddress = useCallback(
    (addr: Omit<Address, 'id'>) => {
      const newAddr: Address = { ...addr, id: `addr-${Date.now()}` };
      setAddresses((prev) => {
        const base = addr.isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
        return [newAddr, ...base];
      });
      setSelectedAddressId(newAddr.id);
      void osonQafeApi.syncProfile(profile, newAddr.street).catch(() => {});
      showToast('Manzil saqlandi', newAddr.street);
    },
    [profile, showToast],
  );

  const upsertAddress = useCallback(
    (label: string, street: string, cityZip = 'Toshkent', instructions?: string): Address => {
      const cleanLabel = label.trim() || 'Uy';
      const cleanStreet = street.trim();
      const existingByLabel = addresses.find(
        (a) => a.label.toLowerCase() === cleanLabel.toLowerCase(),
      );

      if (existingByLabel) {
        const updated: Address = {
          ...existingByLabel,
          label: cleanLabel,
          street: cleanStreet,
          cityZip: cityZip || existingByLabel.cityZip || 'Toshkent',
          instructions: instructions ?? existingByLabel.instructions,
          isDefault: true,
        };
        setAddresses((prev) =>
          prev.map((a) =>
            a.id === updated.id ? updated : { ...a, isDefault: false },
          ),
        );
        setSelectedAddressId(updated.id);
        void osonQafeApi.syncProfile(profile, cleanStreet).catch(() => {});
        showToast('Manzil saqlandi', `${updated.label}: ${updated.street}`);
        return updated;
      }

      const created: Address = {
        id: `addr-${Date.now()}`,
        label: cleanLabel,
        street: cleanStreet,
        cityZip: cityZip || 'Toshkent',
        instructions,
        isDefault: true,
      };
      setAddresses((prev) => [created, ...prev.map((a) => ({ ...a, isDefault: false }))]);
      setSelectedAddressId(created.id);
      void osonQafeApi.syncProfile(profile, cleanStreet).catch(() => {});
      showToast('Manzil saqlandi', `${created.label}: ${created.street}`);
      return created;
    },
    [addresses, profile, showToast],
  );

  const removeAddress = useCallback(
    (id: string) => {
      setAddresses((prev) => {
        const filtered = prev.filter((a) => a.id !== id);
        if (selectedAddressId === id) {
          setSelectedAddressId(filtered[0]?.id ?? '');
        }
        return filtered;
      });
      showToast('Manzil o‘chirildi', undefined, 'info');
    },
    [selectedAddressId, showToast],
  );

  const addPaymentMethod = useCallback(
    (method: Omit<PaymentMethod, 'id'>) => {
      const created: PaymentMethod = { ...method, id: `pay-${Date.now()}` };
      setPaymentMethods((prev) => [created, ...prev]);
      setSelectedPaymentMethodId(created.id);
      showToast('To‘lov usuli qo‘shildi', created.title);
    },
    [showToast],
  );

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  }, []);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const logout = useCallback(() => {
    void osonQafeApi.logout().catch(() => {});
    setStoredCustomerToken(null);
    setIsLoggedOut(true);
    showToast('Oson Qafe hisobidan chiqildi', 'Istalgan vaqt qayta kirishingiz mumkin', 'info');
  }, [showToast]);

  const signBackIn = useCallback(() => {
    setAuthModalOpen(true);
  }, []);

  const openAuthModal = useCallback(() => setAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const completeCustomerAuth = useCallback(
    (user: AuthUser, token: string, toastMsg: string) => {
      setStoredCustomerToken(token);
      setProfile((prev) => ({
        ...prev,
        name: user.name,
        email: user.email,
        phone: user.phone || prev.phone,
      }));
      setIsLoggedOut(false);
      setAuthModalOpen(false);
      navigate('home');
      showToast(toastMsg);
    },
    [navigate, showToast],
  );

  const redirectAdminToPanel = useCallback(
    (adminToken: string) => {
      const adminBase = (import.meta.env.VITE_ADMIN_URL || 'http://localhost:3001').replace(/\/+$/, '');
      setAuthModalOpen(false);
      showToast('Admin panelga yo‘naltirilmoqda...');
      window.location.href = `${adminBase}/#authToken=${encodeURIComponent(adminToken)}`;
    },
    [showToast],
  );

  const value: AppContextValue = {
    route,
    selectedDishId,
    selectedOrderId,
    searchInitialQuery,
    setSearchInitialQuery,
    navigate,
    goBack,
    dishes,
    cart,
    cartCount,
    orderNote,
    setOrderNote,
    activePromo,
    pricing,
    addToCart,
    updateCartQuantity,
    removeCartItem,
    clearCart,
    applyPromoCode,
    removePromoCode,
    favoriteDishIds,
    toggleFavoriteDish,
    orders,
    lastConfirmedOrderId,
    placeOrder,
    reorder,
    advanceOrderStatus,
    profile,
    updateProfile,
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    addAddress,
    upsertAddress,
    removeAddress,
    paymentMethods,
    selectedPaymentMethodId,
    setSelectedPaymentMethodId,
    addPaymentMethod,
    settings,
    updateSettings,
    notifications,
    unreadNotificationsCount,
    markAllNotificationsRead,
    isLoggedOut,
    logout,
    signBackIn,
    authModalOpen,
    openAuthModal,
    closeAuthModal,
    completeCustomerAuth,
    redirectAdminToPanel,
    toasts,
    showToast,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
