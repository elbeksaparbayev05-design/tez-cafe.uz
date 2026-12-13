export type {
  AdminOrderItem as OrderItem,
  AdminOrderStatus,
  BackendDish,
  CustomerRecord,
  DashboardStats,
  DishType,
  KitchenStationState,
  MessageThread,
  ReportDoc,
} from '@oson-qafe/shared';

export type NavTab =
  | 'Dashboard'
  | 'Menu'
  | 'Analytics'
  | 'Order'
  | 'Customer'
  | 'Sales'
  | 'Message'
  | 'Report'
  | 'Profile';

export interface RevenuePoint {
  month: string;
  fullMonth: string;
  actual: number;
  target: number;
  orders: number;
}
