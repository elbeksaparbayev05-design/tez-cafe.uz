export type PageRoute =
  | 'home'
  | 'restaurant'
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

export type FoodCategory = 'All' | 'Burger' | 'Pizza' | 'Sushi' | 'Healthy' | 'Pasta';

export interface DishExtra {
  id: string;
  name: string;
  price: number;
}

export interface NutritionInfo {
  calories: number;
  protein: string;
  carbs: string;
  fat: string;
}

export interface Dish {
  id: string;
  restaurantId: string;
  restaurantName: string;
  name: string;
  description: string;
  category: Exclude<FoodCategory, 'All'>;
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

export interface RestaurantReview {
  id: string;
  author: string;
  avatar: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisines: string[];
  categories: Exclude<FoodCategory, 'All'>[];
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  deliveryFee: number;
  freeDeliveryOver?: number;
  distance: string;
  address: string;
  hours: string;
  promoBanner?: string;
  heroImage: string;
  thumbnailImage: string;
  galleryImages: string[];
  isPopular?: boolean;
  reviews: RestaurantReview[];
}

export interface CartItem {
  cartItemId: string;
  dishId: string;
  restaurantId: string;
  restaurantName: string;
  name: string;
  image: string;
  basePrice: number;
  selectedExtras: DishExtra[];
  quantity: number;
  unitTotal: number;
}

export interface PromoOffer {
  id: string;
  title: string;
  highlight: string;
  subtitle: string;
  code: string;
  discountType: 'percent' | 'free_delivery' | 'flat';
  discountValue: number;
  maxDiscount?: number;
  minOrder: number;
  expiresIn: string;
  theme: 'green' | 'amber' | 'slate' | 'orange';
  badge: string;
  image: string;
  isExclusive?: boolean;
}

export interface Address {
  id: string;
  label: string;
  street: string;
  cityZip: string;
  instructions?: string;
  isDefault: boolean;
}

export type PaymentBrand = 'visa' | 'mastercard' | 'paypal' | 'applepay' | 'cod';

export interface PaymentMethod {
  id: string;
  brand: PaymentBrand;
  title: string;
  subtitle: string;
  last4?: string;
  expiry?: string;
  isDefault: boolean;
}

export type OrderStatus = 'confirmed' | 'preparing' | 'on_the_way' | 'delivered';

export interface OrderTimelineStep {
  status: OrderStatus;
  label: string;
  time: string;
  completed: boolean;
}

export interface Order {
  id: string;
  restaurantId: string;
  restaurantName: string;
  restaurantImage: string;
  restaurantAddress: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  promoCode?: string;
  note?: string;
  address: Address;
  paymentMethodTitle: string;
  status: OrderStatus;
  estimatedDelivery: string;
  createdAt: string;
  courier: {
    name: string;
    rating: number;
    phone: string;
    vehicle: string;
    avatar: string;
  };
  timeline: OrderTimelineStep[];
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  avatar: string;
  memberSince: string;
}

export interface AppSettings {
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
