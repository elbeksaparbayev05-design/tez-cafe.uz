import { motion } from 'framer-motion';
import { ArrowRight, Star } from 'lucide-react';
import type { Dish } from '../types';

interface DishCardProps {
  dish: Dish;
  onSelectDish: (dish: Dish) => void;
}

export function DishCard({ dish, onSelectDish }: DishCardProps) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25 }}
      className="bg-white rounded-[20px] p-3.5 border border-[#F0F0EB] shadow-card hover:shadow-card-hover transition-shadow flex flex-col"
    >
      {/* Image Box */}
      <div
        onClick={() => onSelectDish(dish)}
        className="relative rounded-[14px] bg-[#F9F9F6] overflow-hidden aspect-[4/3] cursor-pointer group"
      >
        <img
          src={dish.image}
          alt={dish.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      {/* Info */}
      <div className="pt-3.5 px-1 pb-1 flex flex-col flex-1 justify-between">
        <div>
          <h3
            onClick={() => onSelectDish(dish)}
            className="text-[15px] font-bold text-[#171717] hover:text-[#FFB800] transition-colors cursor-pointer truncate"
          >
            {dish.name}
          </h3>

          <div className="mt-1 flex items-center gap-1.5 text-xs">
            <Star className="w-3.5 h-3.5 text-[#FFB800] fill-[#FFB800]" />
            <span className="font-bold text-[#171717]">
              {dish.rating.toFixed(1)}
            </span>
            <span className="text-[#858585]">({dish.reviewsCount})</span>
          </div>
        </div>

        {/* Price + Yellow Action Button */}
        <div className="mt-3.5 flex items-center justify-between gap-2">
          <span className="text-[17px] font-extrabold text-[#171717]">
            ${dish.price.toFixed(2)}
          </span>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => onSelectDish(dish)}
            className="h-8 px-3.5 rounded-full bg-[#FFB800] hover:bg-[#FFC928] text-[#171717] text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <span>Batafsil</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.4} />
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
