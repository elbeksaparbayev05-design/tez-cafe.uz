import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Search, SearchX, X } from 'lucide-react';
import { DishCard } from '../components/cards/DishCard';
import { EmptyState } from '../components/ui/EmptyState';
import { useApp } from '../context/AppContext';
import { FOOD_CATEGORIES, POPULAR_SEARCH_TERMS } from '../data/mockData';
import type { FoodCategory } from '../types';

type SortOption = 'recommended' | 'rating' | 'price_asc' | 'fast';

export const SearchPage: React.FC = () => {
  const { dishes, searchInitialQuery: query, setSearchInitialQuery: setQuery } = useApp();
  const [category, setCategory] = useState<FoodCategory>('All');
  const [sortBy, setSortBy] = useState<SortOption>('recommended');

  const normalizedQuery = query.trim().toLowerCase();

  const matchingDishes = useMemo(() => {
    const list = dishes.filter((d) => {
      const catMatch = category === 'All' || d.category === category;
      const qMatch =
        !normalizedQuery ||
        d.name.toLowerCase().includes(normalizedQuery) ||
        d.description.toLowerCase().includes(normalizedQuery) ||
        d.category.toLowerCase().includes(normalizedQuery) ||
        d.ingredients.some((ing) => ing.toLowerCase().includes(normalizedQuery));
      return catMatch && qMatch;
    });

    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'fast') {
      return [...list].sort((a, b) => parseInt(a.prepTime, 10) - parseInt(b.prepTime, 10));
    }
    return list;
  }, [dishes, category, normalizedQuery, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setSortBy('recommended');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111318] dark:text-white">
          Menyu va Qidiruv
        </h1>
        <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A0A5AD] mt-1">
          Do‘konimiz menyusidan taomlar, toifalar va masalliqlar bo‘yicha qidiring
        </p>
      </div>

      {/* Search Input */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Taom nomi yoki masalliq bo‘yicha qidirish..."
            className="w-full rounded-2xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 focus:border-[#FFC107] pl-11 pr-10 py-3.5 text-sm text-[#111318] dark:text-white placeholder-[#9CA3AF] focus:outline-none shadow-2xs transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Qidiruvni tozalash"
              className="absolute right-3 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-[#F3F4F6] dark:bg-white/10 flex items-center justify-center text-[#6B7280] dark:text-[#A0A5AD] hover:text-[#111318] dark:hover:text-white cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Sort selector */}
        <div className="relative sm:w-64">
          <ArrowUpDown
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D97706] dark:text-[#FFC107] pointer-events-none"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Natijalarni saralash"
            className="w-full h-full rounded-2xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 pl-10 pr-4 py-3.5 text-sm text-[#111318] dark:text-white focus:border-[#FFC107] focus:outline-none shadow-2xs cursor-pointer"
          >
            <option value="recommended">Saralash: Tavsiya etilgan</option>
            <option value="rating">Saralash: Yuqori reyting</option>
            <option value="fast">Saralash: Eng tez tayyorlanadigan</option>
            <option value="price_asc">Saralash: Arzondan qimmatga</option>
          </select>
        </div>
      </div>

      {/* Popular Searches */}
      <div>
        <p className="text-xs font-semibold text-[#6B7280] dark:text-[#A0A5AD] uppercase tracking-wider mb-2.5">
          Ommabop qidiruvlar
        </p>
        <div className="flex flex-wrap gap-2">
          {POPULAR_SEARCH_TERMS.map((term) => {
            const active = query.toLowerCase() === term.toLowerCase();
            return (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(active ? '' : term)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FFC107] border-[#FFC107] text-[#111318]'
                    : 'bg-white dark:bg-[#171B20] border-[#EAECEF] dark:border-white/[0.07] text-[#6B7280] dark:text-[#A0A5AD] hover:text-[#111318] dark:hover:text-white hover:border-[#D1D5DB]'
                }`}
              >
                {term}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {FOOD_CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-full px-4 py-2 text-xs font-bold border shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#111318] dark:bg-[#FFC107] border-[#111318] dark:border-[#FFC107] text-white dark:text-[#111318]'
                  : 'bg-white dark:bg-[#111418] border-[#EAECEF] dark:border-white/[0.07] text-[#6B7280] dark:text-[#A0A5AD] hover:text-[#111318] dark:hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Results */}
      {matchingDishes.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="Natija topilmadi"
          description={`"${query || category}" bo‘yicha taom topilmadi. Boshqa so‘z bilan qidiring yoki filtrlarni tozalang.`}
          actionLabel="Filtrlarni tozalash"
          onAction={resetFilters}
        />
      ) : (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-bold text-[#111318] dark:text-white">Taomlar</h2>
            <span className="text-xs text-[#6B7280] dark:text-[#A0A5AD]">
              {matchingDishes.length} ta taom
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {matchingDishes.map((dish) => (
              <DishCard key={dish.id} dish={dish} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
