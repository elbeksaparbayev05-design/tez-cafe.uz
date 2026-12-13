import type {
  Address,
  AuthUser,
  BackendDish,
  BackendOrder,
  CartItem as SharedCartItem,
  CourierInfo,
  DishCategoryName,
  DishExtra,
  NutritionInfo,
  Order as SharedOrder,
  OrderStatus,
  OrderTimelineStep,
  PaymentBrand,
  PaymentMethod,
  PromoOffer as SharedPromoOffer,
  UserRole,
} from '@oson-qafe/shared';

export type {
  Address,
  AuthUser,
  BackendDish,
  BackendOrder,
  CourierInfo,
  DishCategoryName,
  DishExtra,
  NutritionInfo,
  OrderStatus,
  OrderTimelineStep,
  PaymentBrand,
  PaymentMethod,
  UserRole,
};

export type PageRoute =
  | 'home'
  | 'food'
  | 'search'
  | 'offers'
  | 'favorites'
  | 'cart'
  | 'checkout'
  | 'order-confirmed'
  | 'tracking'
  | 'orders'
  | 'profile';

export type FoodCategory = 'All' | DishCategoryName;

export interface Dish {
  id: string;
  name: string;
  description: string;
  category: DishCategoryName;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  prepTime: string;
  image: string;
  isPopular?: boolean;
  isRecommended?: boolean;
  isSpicy?: boolean;
  isVegan?: boolean;
  ingredients: string[];
  extras: DishExtra[];
  nutrition: NutritionInfo;
}

export interface CartItem extends Omit<SharedCartItem, 'category'> {
  category: DishCategoryName;
}

export interface PromoOffer extends SharedPromoOffer {
  theme: 'green' | 'amber' | 'slate' | 'orange';
  image: string;
  isExclusive?: boolean;
}

export interface Order extends Omit<SharedOrder, 'items'> {
  items: CartItem[];
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  avatar: string;
  memberSince: string;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  pushNotifications: boolean;
  orderUpdatesSms: boolean;
  promoEmails: boolean;
  contactlessDelivery: boolean;
  ecoPackaging: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'order' | 'promo' | 'system';
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'success' | 'info' | 'warning';
}
