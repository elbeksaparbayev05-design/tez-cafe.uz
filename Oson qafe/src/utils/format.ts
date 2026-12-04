import type { CartItem, PromoOffer } from '../types';

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function calculateCartPricing(
  items: CartItem[],
  baseDeliveryFee: number,
  freeDeliveryOver: number | undefined,
  activePromo: PromoOffer | null,
) {
  const subtotal = items.reduce((sum, item) => sum + item.unitTotal * item.quantity, 0);

  if (items.length === 0) {
    return {
      subtotal: 0,
      deliveryFee: 0,
      discount: 0,
      total: 0,
      freeDeliveryApplied: false,
    };
  }

  let deliveryFee = baseDeliveryFee;
  let freeDeliveryApplied = false;

  if (freeDeliveryOver !== undefined && subtotal >= freeDeliveryOver) {
    deliveryFee = 0;
    freeDeliveryApplied = true;
  }

  let discount = 0;

  if (activePromo && subtotal >= activePromo.minOrder) {
    if (activePromo.discountType === 'free_delivery') {
      discount = deliveryFee;
      deliveryFee = 0;
      freeDeliveryApplied = true;
    } else if (activePromo.discountType === 'percent') {
      const raw = subtotal * (activePromo.discountValue / 100);
      discount = activePromo.maxDiscount ? Math.min(raw, activePromo.maxDiscount) : raw;
    } else if (activePromo.discountType === 'flat') {
      discount = Math.min(activePromo.discountValue, subtotal);
    }
  }

  const total = Math.max(0, subtotal + deliveryFee - (activePromo?.discountType === 'free_delivery' ? 0 : discount));

  return {
    subtotal: Number(subtotal.toFixed(2)),
    deliveryFee: Number(deliveryFee.toFixed(2)),
    discount: Number(discount.toFixed(2)),
    total: Number(total.toFixed(2)),
    freeDeliveryApplied,
  };
}

export function generateOrderId(): string {
  const num = Math.floor(10000000 + Math.random() * 89999999);
  return `#FLV${num}`;
}

export function formatCurrentTime(offsetMinutes = 0): string {
  const date = new Date(Date.now() + offsetMinutes * 60000);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
