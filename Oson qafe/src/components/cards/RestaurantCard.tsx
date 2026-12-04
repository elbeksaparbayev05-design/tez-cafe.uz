import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Heart, Truck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Restaurant } from '../../types';
import { formatCurrency } from '../../utils/format';
import { FoodImage } from '../ui/FoodImage';
import { RatingBadge } from '../ui/RatingBadge';

interface RestaurantCardProps {
  restaurant: Restaurant;
  variant?: 'default' | 'compact';
}

export const RestaurantCard: React.FC<RestaurantCardProps> = ({
  restaurant,
  variant = 'default',
}) => {
  const { favoriteRestaurantIds, toggleFavoriteRestaurant, navigate } = useApp();
  const isFav = favoriteRestaurantIds.includes(restaurant.id);

  const handleOpen = () => {
    navigate('restaurant', { restaurantId: restaurant.id });
  };

  if (variant === 'compact') {
    return (
      <motion.div
        whileHover={{ y: -2 }}
        onClick={handleOpen}
        className="group flex items-center gap-3.5 rounded-2xl bg-[#171B20] border border-white/[0.06] hover:border-[#FF650D]/40 p-3 transition-colors cursor-pointer"
      >
        <FoodImage
          src={restaurant.thumbnailImage}
          alt={restaurant.name}
          className="h-16 w-16 shrink-0 rounded-full ring-2 ring-white/5"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-semibold text-white truncate group-hover:text-[#FF8A24] transition-colors">
              {restaurant.name}
            </h3>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavoriteRestaurant(restaurant.id);
              }}
              aria-label={isFav ? 'Sevimlilardan olish' : 'Sevimlilarga saqlash'}
              className="h-8 w-8 shrink-0 rounded-full flex items-center justify-center hover:bg-white/5 transition-colors cursor-pointer"
            >
              <Heart
                size={16}
                className={isFav ? 'fill-[#FF650D] text-[#FF650D]' : 'text-[#A0A5AD]'}
              />
            </button>
          </div>
          <p className="text-xs text-[#A0A5AD] truncate">{restaurant.cuisines.join(' • ')}</p>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1.5 text-xs text-[#A0A5AD]">
            <RatingBadge rating={restaurant.rating} compact />
            <span>•</span>
            <span>{restaurant.deliveryTime}</span>
            <span>•</span>
            <span className="text-white/90">{formatCurrency(restaurant.deliveryFee)} yetkazish</span>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      onClick={handleOpen}
      className="group relative overflow-hidden rounded-3xl bg-[#171B20] border border-white/[0.06] hover:border-[#FF650D]/40 shadow-lg shadow-black/30 transition-colors cursor-pointer"
    >
      <div className="relative h-44 w-full overflow-hidden">
        <FoodImage
          src={restaurant.heroImage}
          alt={restaurant.name}
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#171B20] via-black/20 to-transparent" />

        {restaurant.promoBanner && (
          <span className="absolute top-3 left-3 rounded-full bg-[#75B943] px-3 py-1 text-[11px] font-semibold text-[#080A0C] shadow-md">
            {restaurant.promoBanner}
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavoriteRestaurant(restaurant.id);
          }}
          aria-label={isFav ? 'Sevimlilardan olish' : 'Sevimlilarga saqlash'}
          className="absolute top-3 right-3 h-9 w-9 rounded-full bg-[#080A0C]/75 backdrop-blur-md border border-white/10 flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
        >
          <Heart
            size={17}
            className={isFav ? 'fill-[#FF650D] text-[#FF650D]' : 'text-white'}
          />
        </button>

        {/* Mini thumbnail collage like reference */}
        <div className="absolute bottom-3 right-3 flex -space-x-2">
          {restaurant.galleryImages.slice(0, 2).map((img, idx) => (
            <FoodImage
              key={idx}
              src={img}
              alt={`${restaurant.name} preview ${idx + 1}`}
              className="h-9 w-9 rounded-xl border-2 border-[#171B20] shadow"
            />
          ))}
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-display text-base font-bold text-white truncate group-hover:text-[#FF8A24] transition-colors">
              {restaurant.name}
            </h3>
            <p className="text-xs text-[#A0A5AD] mt-0.5 truncate">
              {restaurant.cuisines.join(' • ')}
            </p>
          </div>
          <div className="shrink-0 rounded-xl bg-[#111418] border border-white/[0.06] px-2.5 py-1">
            <RatingBadge rating={restaurant.rating} compact />
          </div>
        </div>

        <div className="mt-3.5 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#A0A5AD]">
          <span className="inline-flex items-center gap-1.5">
            <Clock size={13} className="text-[#FF8A24]" />
            {restaurant.deliveryTime}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Truck size={13} className="text-[#75B943]" />
            {formatCurrency(restaurant.deliveryFee)} yetkazish
          </span>
        </div>
      </div>
    </motion.div>
  );
};
