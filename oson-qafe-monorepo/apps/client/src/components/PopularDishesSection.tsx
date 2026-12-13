import { ChevronRight } from 'lucide-react';
import { CATEGORIES } from '../data/menuData';
import type { CategoryId, Dish } from '../types';
import { DishCard } from './DishCard';

interface PopularDishesSectionProps {
  dishes: Dish[];
  selectedCategory: CategoryId;
  showAllMenu: boolean;
  onResetCategory: () => void;
  onToggleShowAll: () => void;
  onSelectDish: (dish: Dish) => void;
}

export function PopularDishesSection({
  dishes,
  selectedCategory,
  showAllMenu,
  onResetCategory,
  onToggleShowAll,
  onSelectDish,
}: PopularDishesSectionProps) {
  const activeCat = CATEGORIES.find((c) => c.id === selectedCategory);
  const categoryLabel =
    selectedCategory === 'all'
      ? showAllMenu
        ? 'Oson Qafe barcha taomlari'
        : 'Oson Qafe xitlari'
      : `${activeCat?.name ?? selectedCategory} menyusi`;

  return (
    <section id="menu" className="py-8 sm:py-10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <h2 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[#171717]">
              {categoryLabel}
            </h2>
            {selectedCategory !== 'all' && (
              <button
                type="button"
                onClick={onResetCategory}
                className="px-3 py-1 rounded-full bg-[#F0F0EB] hover:bg-[#FFB800]/20 text-[11px] font-semibold text-[#171717] transition-colors cursor-pointer"
              >
                Ommaboplar
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleShowAll}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#171717] hover:text-[#FFB800] transition-colors cursor-pointer shrink-0"
          >
            <span>
              {showAllMenu && selectedCategory === 'all'
                ? 'Ommaboplar'
                : 'Barchasi'}
            </span>
            <span className="w-4 h-4 rounded-full bg-[#FFB800] flex items-center justify-center">
              <ChevronRight className="w-3 h-3 text-white" strokeWidth={3} />
            </span>
          </button>
        </div>

        {/* Product Cards Grid */}
        {dishes.length === 0 ? (
          <div className="bg-white rounded-[20px] border border-[#F0F0EB] p-8 text-center text-sm text-[#858585]">
            Ushbu kategoriyada hozircha mavjud taomlar topilmadi.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {dishes.map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
                onSelectDish={onSelectDish}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
