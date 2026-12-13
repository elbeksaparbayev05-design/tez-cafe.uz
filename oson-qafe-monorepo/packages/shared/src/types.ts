export type UserRole = 'admin' | 'customer';

export interface AuthUser {
  id: string;
  username?: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  role: UserRole;
  createdAt?: string;
}

export type UserSession = AuthUser;

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface ForgotPasswordResponse {
  ok: boolean;
  message: string;
  demoCode?: string;
}

export type CategoryId =
  | 'all'
  | 'burger'
  | 'pizza'
  | 'pasta'
  | 'salad'
  | 'desserts'
  | 'drinks';

export type DishCategoryName = 'Burger' | 'Pizza' | 'Pasta' | 'Salad' | 'Desserts' | 'Drinks';

export interface CategoryItem {
  id: Exclude<CategoryId, 'all'>;
  name: string;
  image: string;
  itemCount: number;
}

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
  backendId?: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  image: string;
  description: string;
  prepTime: string;
  calories: string;
  ingredients: string[];
  extras?: DishExtra[];
  nutrition?: NutritionInfo;
  isPopular?: boolean;
  isRecommended?: boolean;
  available?: boolean;
}

export interface BackendDish {
  id: string;
  webId?: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating?: number;
  reviewCount?: number;
  prepTime?: string;
  calories?: string;
  image: string;
  webImage?: string;
  description: string;
  ingredients?: string[];
  extras?: DishExtra[];
  nutrition?: NutritionInfo;
  isPopular?: boolean;
  isRecommended?: boolean;
  available?: boolean;
}

export interface CartItem {
  cartItemId: string;
  dishId: string;
  name: string;
  category: string;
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
  badge: string;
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
export type AdminOrderStatus = 'Kutilmoqda' | 'Bajarildi';

export interface OrderTimelineStep {
  status: OrderStatus;
  label: string;
  time: string;
  completed: boolean;
}

export interface CourierInfo {
  name: string;
  rating: number;
  phone: string;
  vehicle: string;
  avatar: string;
}

export interface Order {
  id: string;
  coverImage: string;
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
  courier: CourierInfo;
  timeline: OrderTimelineStep[];
}

export type DishType =
  | 'chicken-salad'
  | 'caesar-noodles'
  | 'stir-noodles'
  | 'beef-bowl'
  | 'margherita'
  | 'salmon-poke';

export interface AdminOrderItem {
  id: string;
  dish: string;
  dishType: DishType;
  price: number;
  date: string;
  status: AdminOrderStatus;
  orderStatus: OrderStatus;
  customer: string;
  channel: 'Onlayn' | 'Zalda';
  source?: string;
  tableOrAddress: string;
}

export interface BackendOrder {
  id: string;
  dish?: string;
  dishType?: DishType;
  price?: number;
  total?: number;
  subtotal?: number;
  deliveryFee?: number;
  discount?: number;
  date?: string;
  adminStatus?: AdminOrderStatus;
  status?: OrderStatus;
  customer?: string;
  customerEmail?: string;
  channel?: 'Onlayn' | 'Zalda';
  source?: string;
  tableOrAddress?: string;
  coverImage?: string;
  items?: CartItem[];
  promoCode?: string;
  note?: string;
  address?: Address;
  paymentMethodTitle?: string;
  estimatedDelivery?: string;
  createdAt?: string;
  courier?: CourierInfo;
  timeline?: OrderTimelineStep[];
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  address?: string;
  channel: 'Onlayn' | 'Zalda';
  visits: number;
  totalSpent: number;
  favoriteDish: string;
  lastOrder: string;
}

export interface MessageEntry {
  from: 'them' | 'me';
  text: string;
  time: string;
}

export interface MessageThread {
  id: string;
  sender: string;
  role: string;
  avatarBg: string;
  initials: string;
  subject: string;
  preview: string;
  time: string;
  unread: boolean;
  messages: MessageEntry[];
}

export interface ReportDoc {
  id: string;
  title: string;
  year: string;
  totalRevenue: string;
  ordersCount: number;
  createdAt: string;
}

export interface DashboardStats {
  availableDishes: number;
  totalOrdersCount: number;
  totalSalesAmount: number;
  totalProfitAmount: number;
  onlineCustomers: number;
  onShopCustomers: number;
  pendingOrders: number;
  completedOrders: number;
  todaysOrders: number;
}

export interface KitchenStationState {
  id: string;
  name: string;
  active: boolean;
  orders: number;
}

export interface CafeSettings {
  cafeName: string;
  ownerEmail: string;
  autoAccept: boolean;
  soundAlert: boolean;
  deliveryFee?: number;
  freeDeliveryOver?: number;
  stations?: KitchenStationState[];
  stationLoad?: number;
}

export type RestaurantSettings = CafeSettings;
