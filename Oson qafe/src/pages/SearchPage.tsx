import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Search, SearchX, X } from 'lucide-react';
import { DishCard } from '../components/cards/DishCard';
import { RestaurantCard } from '../components/cards/RestaurantCard';
import { EmptyState } from '../components/ui/EmptyState';
import { useApp } from '../context/AppContext';
import { DISHES, FOOD_CATEGORIES, POPULAR_SEARCH_TERMS, RESTAURANTS } from '../data/mockData';
import type { FoodCategory } from '../types';

type SortOption = 'recommended' | 'rating' | 'price_asc' | 'fast';

export const SearchPage: React.FC = () => {
  const { searchInitialQuery: query, setSearchInitialQuery: setQuery } = useApp();
  const [category, setCategory] = useState<FoodCategory>('All');
  const [sortBy, setSortBy] = useState<SortOption>('recommended');

  const normalizedQuery = query.trim().toLowerCase();

  const matchingRestaurants = useMemo(() => {
    const list = RESTAURANTS.filter((r) => {
      const catMatch = category === 'All' || r.categories.includes(category);
      const qMatch =
        !normalizedQuery ||
        r.name.toLowerCase().includes(normalizedQuery) ||
        r.cuisines.some((c) => c.toLowerCase().includes(normalizedQuery));
      return catMatch && qMatch;
    });

    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    if (sortBy === 'fast') {
      return [...list].sort(
        (a, b) => parseInt(a.deliveryTime, 10) - parseInt(b.deliveryTime, 10),
      );
    }
    return list;
  }, [category, normalizedQuery, sortBy]);

  const matchingDishes = useMemo(() => {
    const list = DISHES.filter((d) => {
      const catMatch = category === 'All' || d.category === category;
      const qMatch =
        !normalizedQuery ||
        d.name.toLowerCase().includes(normalizedQuery) ||
        d.description.toLowerCase().includes(normalizedQuery) ||
        d.restaurantName.toLowerCase().includes(normalizedQuery) ||
        d.category.toLowerCase().includes(normalizedQuery);
      return catMatch && qMatch;
    });

    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'fast') {
      return [...list].sort((a, b) => parseInt(a.prepTime, 10) - parseInt(b.prepTime, 10));
    }
    return list;
  }, [category, normalizedQuery, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setSortBy('recommended');
  };

  const hasResults = matchingRestaurants.length > 0 || matchingDishes.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">Qidiruv</h1>
        <p className="text-xs sm:text-sm text-[#A0A5AD] mt-1">
          Restoranlar, oshxonalar va yangi tayyorlangan taomlar bo‘yicha qidiring
        </p>
      </div>

      {/* Search Input */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A5AD]"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Taom yoki restoran qidirish..."
            className="w-full rounded-2xl bg-[#171B20] border border-white/10 focus:border-[#FF650D] pl-11 pr-10 py-3.5 text-sm text-white placeholder-[#A0A5AD] focus:outline-none transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Qidiruvni tozalash"
              className="absolute right-3 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-white/10 flex items-center justify-center text-[#A0A5AD] hover:text-white cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Sort selector */}
        <div className="relative sm:w-64">
          <ArrowUpDown
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#FF8A24] pointer-events-none"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Natijalarni saralash"
            className="w-full h-full rounded-2xl bg-[#171B20] border border-white/10 pl-10 pr-4 py-3.5 text-sm text-white focus:border-[#FF650D] focus:outline-none cursor-pointer"
          >
            <option value="recommended">Saralash: Tavsiya etilgan</option>
            <option value="rating">Saralash: Yuqori reyting</option>
            <option value="fast">Saralash: Eng tez yetkazish</option>
            <option value="price_asc">Saralash: Arzondan qimmatga</option>
          </select>
        </div>
      </div>

      {/* Popular Searches */}
      <div>
        <p className="text-xs font-semibold text-[#A0A5AD] uppercase tracking-wider mb-2.5">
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
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FF650D] border-[#FF650D] text-white'
                    : 'bg-[#171B20] border-white/[0.07] text-[#A0A5AD] hover:text-white hover:border-white/20'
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
              className={`inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-semibold border shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#FF650D]/15 border-[#FF650D] text-white'
                  : 'bg-[#111418] border-white/[0.07] text-[#A0A5AD] hover:text-white'
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Results */}
      {!hasResults ? (
        <EmptyState
          icon={SearchX}
          title="Natija topilmadi"
          description={`"${query || category}" bo‘yicha restoran yoki taom topilmadi. Boshqa so‘z bilan qidiring yoki filtrlarni tozalang.`}
          actionLabel="Filtrlarni tozalash"
          onAction={resetFilters}
        />
      ) : (
        <div className="space-y-8">
          {matchingRestaurants.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-lg font-bold text-white">
                  {normalizedQuery ? 'Mos restoranlar' : 'Yaqin atrofdagi eng yaxshi restoranlar'}
                </h2>
                <span className="text-xs text-[#A0A5AD]">
                  {matchingRestaurants.length} ta topildi
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {matchingRestaurants.map((rest) => (
                  <RestaurantCard key={rest.id} restaurant={rest} variant="compact" />
                ))}
              </div>
            </section>
          )}

          {matchingDishes.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-lg font-bold text-white">Taomlar</h2>
                <span className="text-xs text-[#A0A5AD]">{matchingDishes.length} ta taom</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {matchingDishes.map((dish) => (
                  <DishCard key={dish.id} dish={dish} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
