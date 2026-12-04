import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { DishCard } from '../components/cards/DishCard';
import { RestaurantCard } from '../components/cards/RestaurantCard';
import { EmptyState } from '../components/ui/EmptyState';
import { useApp } from '../context/AppContext';
import { DISHES, RESTAURANTS } from '../data/mockData';

export const FavoritesPage: React.FC = () => {
  const { favoriteRestaurantIds, favoriteDishIds, navigate } = useApp();
  const [tab, setTab] = useState<'restaurants' | 'dishes'>('restaurants');

  const savedRestaurants = RESTAURANTS.filter((r) => favoriteRestaurantIds.includes(r.id));
  const savedDishes = DISHES.filter((d) => favoriteDishIds.includes(d.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            Sevimlilar
          </h1>
          <p className="text-xs sm:text-sm text-[#A0A5AD] mt-1">
            Saqlangan restoranlar va yoqtirgan taomlaringiz avtomatik saqlanadi
          </p>
        </div>

        {/* Toggle Pills */}
        <div className="inline-flex rounded-2xl bg-[#111418] border border-white/[0.07] p-1 self-start">
          <button
            type="button"
            onClick={() => setTab('restaurants')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'restaurants'
                ? 'bg-[#FF650D] text-white'
                : 'text-[#A0A5AD] hover:text-white'
            }`}
          >
            Saqlangan restoranlar ({savedRestaurants.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('dishes')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'dishes' ? 'bg-[#FF650D] text-white' : 'text-[#A0A5AD] hover:text-white'
            }`}
          >
            Sevimli taomlar ({savedDishes.length})
          </button>
        </div>
      </div>

      {tab === 'restaurants' ? (
        savedRestaurants.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Hali saqlangan restoranlar yo‘q"
            description="Sevimli oshxonalaringizni bu yerda saqlash uchun istalgan restoran kartasidagi yurakchani bosing."
            actionLabel="Restoranlarni ko‘rish"
            onAction={() => navigate('home')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {savedRestaurants.map((rest) => (
              <RestaurantCard key={rest.id} restaurant={rest} variant="compact" />
            ))}
          </div>
        )
      ) : savedDishes.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Hali sevimli taomlar yo‘q"
          description="Tez qayta buyurtma berish uchun yoqtirgan taomlaringizni saqlab qo‘ying."
          actionLabel="Taomlarni kashf etish"
          onAction={() => navigate('home')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {savedDishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      )}
    </div>
  );
};
