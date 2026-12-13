import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  Clock,
  Flame,
  Minus,
  Phone,
  Plus,
  RefreshCw,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/menuData';
import { vebApi } from '../services/api';
import type { Dish, Order, UserSession } from '../types';

interface DishDetailModalProps {
  dish: Dish | null;
  user?: UserSession | null;
  token?: string | null;
  onClose: () => void;
  onOrderSuccess?: (order: Order, dishName: string) => void;
}

export function DishDetailModal({
  dish,
  user = null,
  token = null,
  onClose,
  onOrderSuccess,
}: DishDetailModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedExtraIds, setSelectedExtraIds] = useState<string[]>([]);
  const [guestName, setGuestName] = useState('');
  const [guestAddress, setGuestAddress] = useState('');
  const [orderError, setOrderError] = useState<string | null>(null);

  const categoryLabel = dish
    ? (CATEGORIES.find((c) => c.id === dish.category)?.name ?? dish.category)
    : '';

  const availableExtras = dish?.extras ?? [];
  const selectedExtras = availableExtras.filter((e) => selectedExtraIds.includes(e.id));
  const extrasTotal = selectedExtras.reduce((s, e) => s + e.price, 0);
  const unitPrice = dish ? dish.price + extrasTotal : 0;
  const totalPrice = unitPrice * quantity;

  const toggleExtra = (id: string) => {
    setSelectedExtraIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleQuickOrder = async () => {
    if (!dish || submitting) return;
    setOrderError(null);
    setSubmitting(true);
    try {
      const createdOrder = await vebApi.placeQuickOrder(dish, user, token, {
        quantity,
        selectedExtras,
        guestName: guestName.trim() || undefined,
        guestAddress: guestAddress.trim() || undefined,
      });
      onOrderSuccess?.(createdOrder, dish.name);
    } catch (err) {
      setOrderError(
        err instanceof Error
          ? err.message
          : 'Buyurtmani serverga yuborib bo‘lmadi. Internet yoki server holatini tekshiring.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {dish && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#171717]/45 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            className="relative z-10 w-full max-w-[540px] max-h-[90vh] overflow-y-auto bg-white rounded-[24px] shadow-2xl border border-[#F0F0EB] my-auto"
          >
            {/* Top Image */}
            <div className="relative h-52 sm:h-64 bg-[#F9F9F6] shrink-0">
              <img
                src={dish.image}
                alt={dish.name}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Taom tafsilotlarini yopish"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/95 shadow-sm flex items-center justify-center text-[#171717] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Details */}
            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFB800]/15 text-[#171717] text-[11px] font-bold">
                    {categoryLabel}
                  </span>
                  <h3 className="mt-2 text-xl sm:text-2xl font-extrabold text-[#171717]">
                    {dish.name}
                  </h3>
                </div>
                <span className="text-xl sm:text-2xl font-extrabold text-[#171717] shrink-0">
                  ${totalPrice.toFixed(2)}
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-[#858585]">
                <span className="inline-flex items-center gap-1 font-bold text-[#171717]">
                  <Star className="w-3.5 h-3.5 text-[#FFB800] fill-[#FFB800]" />
                  {dish.rating.toFixed(1)} ({dish.reviewsCount} ta sharh)
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#FFB800]" />
                  {dish.prepTime}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-[#FFB800]" />
                  {dish.calories}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#858585]">
                {dish.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {dish.ingredients.map((ing) => (
                  <span
                    key={ing}
                    className="px-2.5 py-1 rounded-full bg-[#FAFAF7] border border-[#F0F0EB] text-[11px] font-medium text-[#171717]"
                  >
                    {ing}
                  </span>
                ))}
              </div>

              {/* Extras Selection */}
              {availableExtras.length > 0 && (
                <div className="mt-5 pt-4 border-t border-[#F0F0EB]">
                  <p className="text-xs font-bold text-[#171717] mb-2">Qo‘shimchalar</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {availableExtras.map((extra) => {
                      const active = selectedExtraIds.includes(extra.id);
                      return (
                        <button
                          key={extra.id}
                          type="button"
                          onClick={() => toggleExtra(extra.id)}
                          className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#FFF9E6] border-[#FFB800] text-[#171717] font-bold'
                              : 'bg-[#FAFAF7] border-[#F0F0EB] text-[#55555D] hover:border-[#D9D9D0]'
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <span
                              className={`w-4 h-4 rounded-md flex items-center justify-center border shrink-0 ${
                                active
                                  ? 'bg-[#FFB800] border-[#FFB800] text-[#171717]'
                                  : 'bg-white border-[#D4D4CE]'
                              }`}
                            >
                              {active && <Check className="w-3 h-3" strokeWidth={3} />}
                            </span>
                            <span className="truncate">{extra.name}</span>
                          </span>
                          <span className="font-bold shrink-0 ml-2">+${extra.price.toFixed(2)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity & Guest Quick Info */}
              <div className="mt-5 pt-4 border-t border-[#F0F0EB] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#171717]">Miqdor</span>
                  <div className="inline-flex items-center gap-2 bg-[#FAFAF7] border border-[#F0F0EB] rounded-full px-2 py-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Kamaytirish"
                      className="w-7 h-7 rounded-full bg-white border border-[#EAEAEF] flex items-center justify-center text-[#171717] hover:bg-[#FFB800]/20 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm font-extrabold text-[#171717]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Ko‘paytirish"
                      className="w-7 h-7 rounded-full bg-[#FFB800] flex items-center justify-center text-[#171717] hover:bg-[#FFC928] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {!user && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Ismingiz (ixtiyoriy)"
                      className="h-9 px-3 rounded-xl bg-[#FAFAF7] border border-[#EAEAEF] text-xs text-[#171717] focus:outline-none focus:border-[#FFB800]"
                    />
                    <input
                      type="text"
                      value={guestAddress}
                      onChange={(e) => setGuestAddress(e.target.value)}
                      placeholder="Yetkazish manzili (Toshkent)"
                      className="h-9 px-3 rounded-xl bg-[#FAFAF7] border border-[#EAEAEF] text-xs text-[#171717] focus:outline-none focus:border-[#FFB800]"
                    />
                  </div>
                )}
              </div>

              {/* Real API Error Feedback */}
              {orderError && (
                <div
                  role="alert"
                  className="mt-4 p-3 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs font-semibold flex items-start justify-between gap-2"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{orderError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleQuickOrder}
                    disabled={submitting}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEE2E2] shrink-0 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Qayta urinish</span>
                  </button>
                </div>
              )}

              {/* Actions */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleQuickOrder}
                  className="flex-1 min-w-[180px] h-11 rounded-full bg-[#FFB800] hover:bg-[#FFC928] disabled:opacity-60 text-[#171717] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{submitting ? 'Yuborilmoqda...' : 'Tezkor buyurtma'}</span>
                </button>
                <a
                  href="tel:+998712348910"
                  aria-label="Qo‘ng‘iroq qilish"
                  title="+998 (71) 234-89-10"
                  className="h-11 w-11 rounded-full bg-[#FAFAF7] hover:bg-[#F0F0EB] border border-[#F0F0EB] text-[#171717] inline-flex items-center justify-center transition-colors shrink-0"
                >
                  <Phone className="w-4 h-4" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
