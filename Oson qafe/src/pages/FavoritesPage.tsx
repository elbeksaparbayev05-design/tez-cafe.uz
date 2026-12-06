import React from 'react';
import { Heart } from 'lucide-react';
import { DishCard } from '../components/cards/DishCard';
import { EmptyState } from '../components/ui/EmptyState';
import { useApp } from '../context/AppContext';
import { DISHES } from '../data/mockData';

export const FavoritesPage: React.FC = () => {
  const { favoriteDishIds, navigate } = useApp();

  const savedDishes = DISHES.filter((d) => favoriteDishIds.includes(d.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111318] dark:text-white">
          Sevimli Taomlar
        </h1>
        <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A0A5AD] mt-1">
          Yoqtirgan fastfud taomlaringiz ({savedDishes.length} ta) avtomatik saqlanadi
        </p>
      </div>

      {savedDishes.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Hali sevimli taomlar yo‘q"
          description="Tez qayta buyurtma berish uchun yoqtirgan taomlaringizdagi yurakchani bosing."
          actionLabel="Taomlarni ko‘rish"
          onAction={() => navigate('home')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {savedDishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      )}
    </div>
  );
};
