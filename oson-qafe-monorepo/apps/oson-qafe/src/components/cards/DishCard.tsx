import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Plus, ShoppingBag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CATEGORY_LABELS } from '../../data/mockData';
import type { Dish } from '../../types';
import { formatCurrency } from '../../utils/format';
import { FoodImage } from '../ui/FoodImage';
import { RatingBadge } from '../ui/RatingBadge';

interface DishCardProps {
  dish: Dish;
  layout?: 'grid' | 'row';
}

export const DishCard: React.FC<DishCardProps> = ({ dish, layout = 'grid' }) => {
  const { addToCart, favoriteDishIds, toggleFavoriteDish, navigate } = useApp();
  const isFav = favoriteDishIds.includes(dish.id);
  const categoryLabel = CATEGORY_LABELS[dish.category];

  const openFoodDetails = () => {
    navigate('food', { dishId: dish.id });
  };

  if (layout === 'row') {
    return (
      <motion.div
        whileHover={{ y: -2 }}
        onClick={openFoodDetails}
        className="group flex items-center gap-3.5 rounded-2xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] hover:border-[#FFC107] p-3 shadow-xs hover:shadow-md transition-all cursor-pointer"
      >
        <FoodImage
          src={dish.image}
          alt={dish.name}
          className="h-16 w-16 shrink-0 rounded-xl"
        />
        <div className="min-w-0 flex-1">
          <h4 className="font-display text-sm font-bold text-[#111318] dark:text-white truncate group-hover:text-[#D97706] dark:group-hover:text-[#FFC107] transition-colors">
            {dish.name}
          </h4>
          <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD] truncate mt-0.5">
            {categoryLabel} • {dish.prepTime}
          </p>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-sm font-extrabold text-[#111318] dark:text-white">
              {formatCurrency(dish.price)}
            </span>
            {dish.originalPrice && (
              <span className="text-xs text-[#9CA3AF] line-through">
                {formatCurrency(dish.originalPrice)}
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            addToCart(dish, 1, []);
          }}
          aria-label={`${dish.name} ni savatchaga qo‘shish`}
          className="h-9 w-9 shrink-0 rounded-full bg-[#FFC107] hover:bg-[#FFB300] text-[#111318] flex items-center justify-center shadow-xs transition-transform active:scale-90 cursor-pointer"
        >
          <Plus size={18} strokeWidth={2.5} />
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      onClick={openFoodDetails}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] hover:border-[#FFC107]/80 p-3 shadow-[0_6px_22px_rgba(15,23,42,0.04)] dark:shadow-black/30 hover:shadow-[0_12px_28px_rgba(15,23,42,0.08)] transition-all cursor-pointer"
    >
      <div className="relative h-44 w-full overflow-hidden rounded-xl bg-[#F5F6F8] dark:bg-[#111418]">
        <FoodImage
          src={dish.image}
          alt={dish.name}
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavoriteDish(dish.id);
          }}
          aria-label={isFav ? 'Sevimlilardan olish' : 'Sevimlilarga saqlash'}
          className="absolute top-2.5 right-2.5 h-8 w-8 rounded-full bg-white/95 dark:bg-[#080A0C]/80 backdrop-blur-xs border border-[#EAECEF] dark:border-white/10 flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer"
        >
          <Heart
            size={15}
            className={isFav ? 'fill-[#EF4444] text-[#EF4444]' : 'text-[#6B7280] dark:text-white'}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col pt-3 px-1">
        <h3 className="font-display text-[15px] font-bold text-[#111318] dark:text-white line-clamp-1 group-hover:text-[#D97706] dark:group-hover:text-[#FFC107] transition-colors">
          {dish.name}
        </h3>

        <div className="mt-1">
          <RatingBadge rating={dish.rating} reviewCount={dish.reviewCount} />
        </div>

        <div className="mt-3.5 pt-2 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-display font-extrabold text-[#111318] dark:text-white">
              {formatCurrency(dish.price)}
            </span>
            {dish.originalPrice && (
              <span className="text-xs text-[#9CA3AF] line-through">
                {formatCurrency(dish.originalPrice)}
              </span>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              addToCart(dish, 1, []);
            }}
            aria-label={`${dish.name} ni savatchaga qo‘shish`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFC107] hover:bg-[#FFB300] px-3.5 py-2 text-xs font-bold text-[#111318] shadow-xs transition-colors cursor-pointer"
          >
            <ShoppingBag size={13} strokeWidth={2.4} />
            <span>Qo‘shish</span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};
