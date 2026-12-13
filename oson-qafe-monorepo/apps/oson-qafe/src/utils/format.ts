export {
  calculateCartPricing,
  formatCurrency,
  formatCurrentTime,
} from '@oson-qafe/shared';

export function generateOrderId(): string {
  const num = Math.floor(10000000 + Math.random() * 89999999);
  return `#OQ${num}`;
}
