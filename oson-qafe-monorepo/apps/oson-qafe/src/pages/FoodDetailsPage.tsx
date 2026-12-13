import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Clock,
  Flame,
  Heart,
  Share2,
  ShoppingBag,
} from 'lucide-react';
import { FoodImage } from '../components/ui/FoodImage';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { RatingBadge } from '../components/ui/RatingBadge';
import { useApp } from '../context/AppContext';
import { CATEGORY_LABELS } from '../data/mockData';
import type { DishExtra } from '../types';
import { formatCurrency } from '../utils/format';

export const FoodDetailsPage: React.FC = () => {
  const {
    dishes,
    selectedDishId,
    goBack,
    navigate,
    addToCart,
    favoriteDishIds,
    toggleFavoriteDish,
    showToast,
  } = useApp();

  const dish = useMemo(
    () => dishes.find((d) => d.id === selectedDishId) ?? dishes[0],
    [dishes, selectedDishId],
  );

  const [selectedExtraIds, setSelectedExtraIds] = useState<string[]>(() =>
    dish.extras[0] ? [dish.extras[0].id] : [],
  );
  const [quantity, setQuantity] = useState(1);

  const isFav = favoriteDishIds.includes(dish.id);

  const selectedExtras: DishExtra[] = useMemo(
    () => dish.extras.filter((e) => selectedExtraIds.includes(e.id)),
    [dish.extras, selectedExtraIds],
  );

  const unitPrice = useMemo(
    () => dish.price + selectedExtras.reduce((sum, e) => sum + e.price, 0),
    [dish.price, selectedExtras],
  );

  const totalPrice = unitPrice * quantity;

  const toggleExtra = (extraId: string) => {
    setSelectedExtraIds((prev) =>
      prev.includes(extraId) ? prev.filter((id) => id !== extraId) : [...prev, extraId],
    );
  };

  const handleAdd = () => {
    addToCart(dish, quantity, selectedExtras);
    navigate('cart');
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => undefined);
    }
    showToast('Taom havolasi nusxalandi', dish.name, 'info');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-8">
      {/* Top action bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 px-4 py-2 text-xs font-semibold text-[#111318] dark:text-white hover:border-[#D1D5DB] dark:hover:border-white/25 shadow-2xs transition-colors cursor-pointer"
        >
          <ArrowLeft size={16} />
          Orqaga
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleFavoriteDish(dish.id)}
            aria-label="Sevimli taomni belgilash"
            className="h-10 w-10 rounded-full bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 flex items-center justify-center hover:border-[#FFC107] shadow-2xs cursor-pointer"
          >
            <Heart
              size={18}
              className={isFav ? 'fill-[#EF4444] text-[#EF4444]' : 'text-[#6B7280] dark:text-white'}
            />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Taomni ulashish"
            className="h-10 w-10 rounded-full bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 flex items-center justify-center text-[#111318] dark:text-white hover:border-[#D1D5DB] shadow-2xs cursor-pointer"
          >
            <Share2 size={18} />
          </button>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Image & Nutrition */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] aspect-[4/3] shadow-md">
            <FoodImage src={dish.image} alt={dish.name} className="h-full w-full" />
            {dish.isSpicy && (
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-[#EF4444] px-3 py-1 text-xs font-bold text-white shadow">
                <Flame size={13} /> Achchiq taom
              </span>
            )}
          </div>

          {/* Nutrition Facts */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] p-4 shadow-xs">
            <p className="text-xs font-semibold text-[#6B7280] dark:text-[#A0A5AD] uppercase tracking-wider mb-3">
              Ozuqaviy qiymati (1 porsiya)
            </p>
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'Kaloriya', value: `${dish.nutrition.calories}` },
                { label: 'Oqsil', value: dish.nutrition.protein },
                { label: 'Uglevod', value: dish.nutrition.carbs },
                { label: 'Yog‘', value: dish.nutrition.fat },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/[0.05] py-2.5 px-2"
                >
                  <p className="font-display text-sm font-bold text-[#111318] dark:text-white">
                    {stat.value}
                  </p>
                  <p className="text-[11px] text-[#6B7280] dark:text-[#A0A5AD] mt-0.5">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Details, Ingredients, Extras, CTA */}
        <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] p-5 sm:p-7 space-y-6 shadow-sm">
          <div>
            <span className="inline-block rounded-full bg-[#FFF4CC] dark:bg-[#FFC107]/15 px-3 py-1 text-[11px] font-bold text-[#B45309] dark:text-[#FFC107]">
              {CATEGORY_LABELS[dish.category]}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111318] dark:text-white mt-2">
              {dish.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs text-[#6B7280] dark:text-[#A0A5AD]">
              <RatingBadge rating={dish.rating} reviewCount={dish.reviewCount} />
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-[#111318] dark:text-white font-medium">
                <Clock size={13} className="text-[#F59E0B]" />
                Tayyorlash {dish.prepTime}
              </span>
            </div>

            <p className="text-sm text-[#6B7280] dark:text-[#A0A5AD] leading-relaxed mt-4">
              {dish.description}
            </p>
          </div>

          {/* Ingredients */}
          <div>
            <h2 className="text-xs font-semibold text-[#6B7280] dark:text-[#A0A5AD] uppercase tracking-wider mb-2.5">
              Asosiy masalliqlar
            </h2>
            <div className="flex flex-wrap gap-2">
              {dish.ingredients.map((ing) => (
                <span
                  key={ing}
                  className="rounded-full bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/[0.07] px-3 py-1 text-xs font-medium text-[#111318] dark:text-white/90"
                >
                  {ing}
                </span>
              ))}
            </div>
          </div>

          {/* Add Extras */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-base font-bold text-[#111318] dark:text-white">
                Qo‘shimchalar
              </h2>
              <span className="text-xs text-[#6B7280] dark:text-[#A0A5AD]">Ixtiyoriy</span>
            </div>
            <div className="space-y-2.5">
              {dish.extras.map((extra) => {
                const checked = selectedExtraIds.includes(extra.id);
                return (
                  <button
                    key={extra.id}
                    type="button"
                    onClick={() => toggleExtra(extra.id)}
                    className={`w-full flex items-center justify-between rounded-2xl px-4 py-3 border transition-all cursor-pointer ${
                      checked
                        ? 'bg-[#FFFDF5] dark:bg-[#FFC107]/10 border-[#FFC107] text-[#111318] dark:text-white'
                        : 'bg-[#F8F9FB] dark:bg-[#111418] border-[#EAECEF] dark:border-white/[0.06] text-[#6B7280] dark:text-[#A0A5AD] hover:border-[#D1D5DB]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={`h-5 w-5 rounded-md flex items-center justify-center border transition-colors ${
                          checked
                            ? 'bg-[#FFC107] border-[#FFC107] text-[#111318]'
                            : 'border-[#D1D5DB] dark:border-white/25 bg-white dark:bg-transparent'
                        }`}
                      >
                        {checked && <Check size={13} strokeWidth={3} />}
                      </span>
                      <span className="text-sm font-medium text-[#111318] dark:text-white">
                        {extra.name}
                      </span>
                    </span>
                    <span className="text-sm font-bold text-[#111318] dark:text-white">
                      +{formatCurrency(extra.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + Add to Cart */}
          <div className="pt-4 border-t border-[#EAECEF] dark:border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD]">Umumiy narx</p>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-2xl font-extrabold text-[#111318] dark:text-white">
                    {formatCurrency(totalPrice)}
                  </span>
                  {dish.originalPrice && (
                    <span className="text-sm text-[#9CA3AF] line-through">
                      {formatCurrency(dish.originalPrice * quantity)}
                    </span>
                  )}
                </div>
              </div>

              <QuantityStepper
                size="md"
                quantity={quantity}
                onDecrement={() => setQuantity((q) => Math.max(1, q - 1))}
                onIncrement={() => setQuantity((q) => q + 1)}
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => toggleFavoriteDish(dish.id)}
                aria-label="Taomni saqlash"
                className="h-13 w-13 shrink-0 rounded-2xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 flex items-center justify-center hover:border-[#FFC107] transition-colors cursor-pointer"
              >
                <Heart
                  size={20}
                  className={isFav ? 'fill-[#EF4444] text-[#EF4444]' : 'text-[#6B7280] dark:text-[#A0A5AD]'}
                />
              </button>

              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={handleAdd}
                className="flex-1 h-13 rounded-full bg-[#FFC107] hover:bg-[#FFB300] text-[#111318] font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-[#FFC107]/25 cursor-pointer"
              >
                <ShoppingBag size={18} />
                Savatchaga qo‘shish • {formatCurrency(totalPrice)}
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
