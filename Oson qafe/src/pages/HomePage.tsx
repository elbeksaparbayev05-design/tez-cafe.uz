import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Search, SlidersHorizontal, Sparkles, Tag } from 'lucide-react';
import { DishCard } from '../components/cards/DishCard';
import { RestaurantCard } from '../components/cards/RestaurantCard';
import { BrandLogo } from '../components/ui/BrandLogo';
import { useApp } from '../context/AppContext';
import { DISHES, FOOD_CATEGORIES, RESTAURANTS } from '../data/mockData';
import type { FoodCategory } from '../types';

export const HomePage: React.FC = () => {
  const { profile, navigate } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory>('All');
  const [quickSearch, setQuickSearch] = useState('');

  const firstName = profile.name.split(' ')[0] || 'Olivia';

  const selectedCategoryLabel =
    FOOD_CATEGORIES.find((c) => c.id === selectedCategory)?.label ?? selectedCategory;

  const filteredRestaurants = useMemo(() => {
    if (selectedCategory === 'All') return RESTAURANTS;
    return RESTAURANTS.filter((r) => r.categories.includes(selectedCategory));
  }, [selectedCategory]);

  const filteredDishes = useMemo(() => {
    const base =
      selectedCategory === 'All'
        ? DISHES
        : DISHES.filter((d) => d.category === selectedCategory);
    return base;
  }, [selectedCategory]);

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('search', { searchQuery: quickSearch.trim() });
  };

  return (
    <div className="space-y-8">
      {/* Greeting & Search Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-[#171B20] via-[#111418] to-[#0D1014] border border-white/[0.06] p-5 sm:p-7 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-3 lg:hidden mb-1">
              <BrandLogo size="sm" onClick={() => navigate('home')} />
            </div>
            <p className="text-sm font-medium text-[#A0A5AD]">
              Salom, {firstName} <span aria-hidden="true">👋</span>
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Bugun nima tanovul qilishni xohlaysiz?
            </h1>
            <p className="text-xs sm:text-sm text-[#A0A5AD]">
              Eng sara restoranlarni kashf eting, buyurtmangizni jonli kuzating va kunlik aksiyalardan foydalaning.
            </p>
          </div>

          {/* Search bar + orange filter action */}
          <form
            onSubmit={handleQuickSearchSubmit}
            className="flex items-center gap-2.5 w-full lg:max-w-md"
          >
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A5AD]"
              />
              <input
                type="text"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Restoran yoki taom qidirish..."
                className="w-full rounded-2xl bg-[#080A0C] border border-white/10 focus:border-[#FF650D] pl-11 pr-4 py-3.5 text-sm text-white placeholder-[#A0A5AD] focus:outline-none transition-colors"
              />
            </div>
            <button
              type="button"
              onClick={() => navigate('search', { searchQuery: quickSearch.trim() })}
              aria-label="Qidiruv va filtrlarni ochish"
              className="h-12 w-12 shrink-0 rounded-2xl bg-[#FF650D] hover:bg-[#FF8A24] text-white flex items-center justify-center shadow-lg shadow-[#FF650D]/25 transition-colors cursor-pointer"
            >
              <SlidersHorizontal size={19} />
            </button>
          </form>
        </div>

        {/* Promo strip inside hero */}
        <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl bg-[#16271A]/70 border border-[#75B943]/25 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="h-9 w-9 rounded-xl bg-[#75B943]/20 text-[#75B943] flex items-center justify-center shrink-0">
              <Sparkles size={18} />
            </span>
            <div>
              <p className="text-xs sm:text-sm font-bold text-white">
                Birinchi buyurtmangiz uchun $10 gacha 50% CHEGIRMA
              </p>
              <p className="text-[11px] text-[#A0A5AD]">
                <span className="font-mono font-semibold text-[#75B943]">WELCOME50</span> promokodidan foydalaning yoki bugungi aksiyalarni ko‘ring
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('offers')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#75B943] hover:bg-[#82c94f] text-[#080A0C] px-3.5 py-2 text-xs font-bold transition-colors shrink-0 cursor-pointer"
          >
            <Tag size={13} />
            Aksiyalarni ko‘rish
          </button>
        </div>
      </section>

      {/* Categories */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold text-white">Toifalar</h2>
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className="text-xs font-semibold text-[#FF8A24] hover:underline cursor-pointer"
          >
            Barchasi
          </button>
        </div>

        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
          {FOOD_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <motion.button
                key={cat.id}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex flex-col items-center justify-center min-w-[76px] sm:min-w-[92px] rounded-2xl px-3 py-3 border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#FF650D]/15 border-[#FF650D] text-white shadow-lg shadow-[#FF650D]/10'
                    : 'bg-[#171B20] border-white/[0.06] text-[#A0A5AD] hover:border-white/15 hover:text-white'
                }`}
              >
                <span className="text-2xl mb-1.5" aria-hidden="true">
                  {cat.emoji}
                </span>
                <span className="text-xs font-semibold">{cat.label}</span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Popular Restaurants */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Mashhur Restoranlar
            </h2>
            <p className="text-xs text-[#A0A5AD]">
              {selectedCategory === 'All'
                ? 'Tez yetkazib berish uchun saralangan eng yaxshi oshxonalar'
                : `Yaqin atrofdagi "${selectedCategoryLabel}" restoranlari`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('search')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF8A24] hover:underline cursor-pointer"
          >
            Barchasi <ArrowRight size={13} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {filteredRestaurants.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      </section>

      {/* Popular Dishes */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Mashhur Taomlar</h2>
            <p className="text-xs text-[#A0A5AD]">
              Savatchangizga qo‘shishga tayyor yangi pishirilgan taomlar
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('search')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF8A24] hover:underline cursor-pointer"
          >
            Barchasi <ArrowRight size={13} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {filteredDishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      </section>
    </div>
  );
};
