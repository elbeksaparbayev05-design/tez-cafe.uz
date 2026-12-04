import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Heart, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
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

  const openFoodDetails = () => {
    navigate('food', { dishId: dish.id });
  };

  if (layout === 'row') {
    return (
      <motion.div
        whileHover={{ y: -1 }}
        onClick={openFoodDetails}
        className="group flex items-center gap-3.5 rounded-2xl bg-[#171B20] border border-white/[0.06] hover:border-[#FF650D]/40 p-3 transition-colors cursor-pointer"
      >
        <FoodImage
          src={dish.image}
          alt={dish.name}
          className="h-16 w-16 shrink-0 rounded-2xl"
        />
        <div className="min-w-0 flex-1">
          <h4 className="font-display text-sm font-semibold text-white truncate group-hover:text-[#FF8A24] transition-colors">
            {dish.name}
          </h4>
          <p className="text-xs text-[#A0A5AD] truncate mt-0.5">{dish.restaurantName}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-sm font-bold text-white">{formatCurrency(dish.price)}</span>
            {dish.originalPrice && (
              <span className="text-xs text-[#A0A5AD] line-through">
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
          className="h-9 w-9 shrink-0 rounded-full bg-[#FF650D] hover:bg-[#FF8A24] text-white flex items-center justify-center shadow-md shadow-[#FF650D]/25 transition-transform active:scale-90 cursor-pointer"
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
      className="group flex flex-col overflow-hidden rounded-3xl bg-[#171B20] border border-white/[0.06] hover:border-[#FF650D]/40 shadow-lg shadow-black/25 transition-colors cursor-pointer"
    >
      <div className="relative h-40 w-full overflow-hidden">
        <FoodImage
          src={dish.image}
          alt={dish.name}
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#171B20]/90 via-transparent to-transparent" />

        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="rounded-full bg-[#080A0C]/80 backdrop-blur-md border border-white/10 px-2.5 py-1">
            <RatingBadge rating={dish.rating} compact />
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavoriteDish(dish.id);
          }}
          aria-label={isFav ? 'Sevimlilardan olish' : 'Sevimlilarga saqlash'}
          className="absolute top-3 right-3 h-8 w-8 rounded-full bg-[#080A0C]/80 backdrop-blur-md border border-white/10 flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
        >
          <Heart
            size={15}
            className={isFav ? 'fill-[#FF650D] text-[#FF650D]' : 'text-white'}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4 pt-2">
        <span className="text-[11px] font-medium text-[#FF8A24] uppercase tracking-wider">
          {dish.restaurantName}
        </span>
        <h3 className="font-display text-base font-bold text-white mt-0.5 line-clamp-1 group-hover:text-[#FF8A24] transition-colors">
          {dish.name}
        </h3>
        <p className="text-xs text-[#A0A5AD] line-clamp-2 mt-1 flex-1">{dish.description}</p>

        <div className="mt-3.5 pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-display font-bold text-white">
                {formatCurrency(dish.price)}
              </span>
              {dish.originalPrice && (
                <span className="text-xs text-[#A0A5AD] line-through">
                  {formatCurrency(dish.originalPrice)}
                </span>
              )}
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#A0A5AD]">
              <Clock size={11} />
              {dish.prepTime}
            </span>
          </div>

          <motion.button
            whileTap={{ scale: 0.9 }}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              addToCart(dish, 1, []);
            }}
            aria-label={`${dish.name} ni savatchaga qo‘shish`}
            className="h-10 w-10 rounded-2xl bg-[#FF650D] hover:bg-[#FF8A24] text-white flex items-center justify-center shadow-lg shadow-[#FF650D]/25 transition-colors cursor-pointer"
          >
            <Plus size={19} strokeWidth={2.5} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};
