export type {
  AuthResponse,
  AuthUser,
  BackendDish,
  BackendOrder,
  CategoryId,
  CategoryItem,
  Dish,
  DishExtra,
  Order,
  OrderStatus,
  OrderTimelineStep,
  UserSession,
} from '@oson-qafe/shared';

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  avatar: string;
  rating: number;
}
