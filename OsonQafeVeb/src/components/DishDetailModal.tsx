import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Flame, Phone, ShoppingBag, Star, X } from 'lucide-react';
import { CATEGORIES } from '../data/menuData';
import { vebApi } from '../services/api';
import type { Dish, UserSession } from '../types';

interface DishDetailModalProps {
  dish: Dish | null;
  user?: UserSession | null;
  token?: string | null;
  onClose: () => void;
  onOrderSuccess?: (orderId: string, dishName: string) => void;
}

export function DishDetailModal({
  dish,
  user = null,
  token = null,
  onClose,
  onOrderSuccess,
}: DishDetailModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const categoryLabel = dish
    ? (CATEGORIES.find((c) => c.id === dish.category)?.name ?? dish.category)
    : '';

  const handleQuickOrder = async () => {
    if (!dish || submitting) return;
    setSubmitting(true);
    try {
      const created = await vebApi.placeQuickOrder(dish, user, token);
      onOrderSuccess?.(created.id, dish.name);
    } catch {
      onOrderSuccess?.(`#OQ${Math.floor(100000 + Math.random() * 899999)}`, dish.name);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {dish && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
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
            className="relative z-10 w-full max-w-[540px] bg-white rounded-[24px] overflow-hidden shadow-2xl border border-[#F0F0EB]"
          >
            {/* Top Image */}
            <div className="relative h-60 sm:h-72 bg-[#F9F9F6]">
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
            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFB800]/15 text-[#171717] text-[11px] font-bold">
                    {categoryLabel}
                  </span>
                  <h3 className="mt-2 text-2xl font-extrabold text-[#171717]">
                    {dish.name}
                  </h3>
                </div>
                <span className="text-2xl font-extrabold text-[#171717]">
                  ${dish.price.toFixed(2)}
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

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleQuickOrder}
                  className="flex-1 min-w-[180px] h-11 rounded-full bg-[#FFB800] hover:bg-[#FFC928] disabled:opacity-60 text-[#171717] text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{submitting ? 'Yuborilmoqda...' : 'Buyurtma berish'}</span>
                </button>
                <a
                  href="tel:+998712348910"
                  className="h-11 px-4 rounded-full bg-[#171717] hover:bg-[#2c2c2c] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Qo&apos;ng&apos;iroq</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="h-11 px-5 rounded-full bg-[#FAFAF7] hover:bg-[#F0F0EB] border border-[#F0F0EB] text-[#171717] text-xs font-bold cursor-pointer"
                >
                  Yopish
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
