import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Clock,
  Flame,
  ListFilter,
  Sparkles,
  Star,
} from 'lucide-react';
import { DishCard } from '../components/cards/DishCard';
import { FoodImage } from '../components/ui/FoodImage';
import { useApp } from '../context/AppContext';
import { DISPLAY_CATEGORIES } from '../data/mockData';
import type { FoodCategory } from '../types';

export const HomePage: React.FC = () => {
  const { dishes, navigate, applyPromoCode } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory>('All');
  const [onlyPopular, setOnlyPopular] = useState(false);

  const selectedCategoryLabel =
    DISPLAY_CATEGORIES.find((c) => c.id === selectedCategory)?.label ?? 'Barcha Taomlar';

  const visibleDishes = useMemo(() => {
    let list =
      selectedCategory === 'All'
        ? dishes
        : dishes.filter((d) => d.category === selectedCategory);
    if (onlyPopular) {
      const pop = list.filter((d) => d.isPopular);
      if (pop.length > 0) list = pop;
    }
    return list;
  }, [dishes, selectedCategory, onlyPopular]);

  const handlePromoOrder = () => {
    applyPromoCode('WELCOME20');
    navigate('cart');
  };

  return (
    <div className="space-y-12">
      {/* Hero Section matching reference website */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#F2F3F6] via-[#F9FAFB] to-white dark:from-[#171B20] dark:via-[#111418] dark:to-[#0D1014] border border-[#EAECEF] dark:border-white/[0.06] px-6 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Copy & CTA */}
          <div className="lg:col-span-6 space-y-5 relative z-10">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#111318] dark:text-white tracking-tight leading-[1.08]">
              Mazali taom,
              <br />
              a’lo{' '}
              <span className="font-mood text-[#F59E0B] dark:text-[#FFC107] font-bold">
                kayfiyat
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#A0A5AD] max-w-md leading-relaxed">
              Do‘konimizning eng sara burger, pitsa, pasta va salqin ichimliklarini issiq holda to‘g‘ridan-to‘g‘ri eshigingizgacha buyurtma qiling.
            </p>

            {/* Primary + Outlined Pills */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate('cart')}
                className="inline-flex items-center gap-2 rounded-full bg-[#FFC107] hover:bg-[#FFB300] text-[#111318] px-6 py-3 text-sm font-bold shadow-md shadow-[#FFC107]/30 transition-all cursor-pointer"
              >
                <span>Buyurtma berish</span>
                <span className="h-5 w-5 rounded-full border border-[#111318]/40 flex items-center justify-center">
                  <ArrowRight size={12} />
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('search')}
                className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#171B20] border-2 border-[#111318] dark:border-white/25 hover:bg-[#111318] dark:hover:bg-white text-[#111318] dark:text-white hover:text-white dark:hover:text-[#111318] px-6 py-2.5 text-sm font-bold transition-colors cursor-pointer"
              >
                <span>Menyuni ko‘rish</span>
                <ListFilter size={15} />
              </button>
            </div>

            {/* Trust Stats Row */}
            <div className="pt-4 flex flex-wrap items-center gap-6 sm:gap-8">
              <div className="flex items-center gap-2.5">
                <span className="h-10 w-10 rounded-full bg-[#FFF4CC] dark:bg-[#FFC107]/15 text-[#D97706] dark:text-[#FFC107] flex items-center justify-center shrink-0">
                  <Clock size={18} />
                </span>
                <div>
                  <p className="font-display text-sm font-extrabold text-[#111318] dark:text-white">
                    20-30 daq
                  </p>
                  <p className="text-[11px] text-[#6B7280] dark:text-[#A0A5AD]">Tez yetkazish</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="h-10 w-10 rounded-full bg-[#FFF4CC] dark:bg-[#FFC107]/15 text-[#D97706] dark:text-[#FFC107] flex items-center justify-center shrink-0">
                  <Award size={18} />
                </span>
                <div>
                  <p className="font-display text-sm font-extrabold text-[#111318] dark:text-white">
                    100%
                  </p>
                  <p className="text-[11px] text-[#6B7280] dark:text-[#A0A5AD]">Yangi mahsulot</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="h-10 w-10 rounded-full bg-[#FFF4CC] dark:bg-[#FFC107]/15 text-[#D97706] dark:text-[#FFC107] flex items-center justify-center shrink-0">
                  <Star size={18} className="fill-[#D97706] dark:fill-[#FFC107]" />
                </span>
                <div>
                  <p className="font-display text-sm font-extrabold text-[#111318] dark:text-white">
                    4.9 / 5.0
                  </p>
                  <p className="text-[11px] text-[#6B7280] dark:text-[#A0A5AD]">Mijozlar bahosi</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Circular Plate + Floating Promo Card */}
          <div className="lg:col-span-6 relative flex items-center justify-center">
            <div className="relative">
              {/* Decorative floating garnish dots */}
              <span className="hidden sm:block absolute -top-3 left-6 h-3 w-3 rounded-full bg-[#EF4444]/80" />
              <span className="hidden sm:block absolute top-10 -right-5 h-4 w-4 rounded-full bg-[#22C55E]/80" />
              <span className="hidden sm:block absolute bottom-12 -left-6 h-4 w-4 rounded-full border-2 border-[#EF4444]/70" />

              {/* Elevated White Plate */}
              <div className="h-64 w-64 sm:h-80 sm:w-80 lg:h-[360px] lg:w-[360px] rounded-full bg-white dark:bg-[#171B20] p-4 sm:p-6 shadow-[0_24px_60px_rgba(15,23,42,0.10)] dark:shadow-black/50 border border-[#EAECEF] dark:border-white/10">
                <FoodImage
                  src="https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=80"
                  alt="Oson Qafe maxsus taomi"
                  className="h-full w-full rounded-full"
                />
              </div>

              {/* Overlapping Floating Deal Card */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="absolute -bottom-3 -right-2 sm:bottom-3 sm:-right-6 w-48 sm:w-52 rounded-2xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 p-3.5 shadow-[0_16px_40px_rgba(15,23,42,0.12)] dark:shadow-black/60"
              >
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D97706] dark:text-[#FFC107]">
                  <Flame size={12} className="fill-[#F59E0B] text-[#F59E0B]" />
                  Issiq taklif
                </p>
                <p className="font-display text-lg font-extrabold text-[#111318] dark:text-white mt-0.5">
                  20% CHEGIRMA
                </p>
                <p className="text-[11px] text-[#6B7280] dark:text-[#A0A5AD]">
                  Birinchi buyurtmangizga
                </p>
                <button
                  type="button"
                  onClick={handlePromoOrder}
                  className="mt-2.5 w-full rounded-full bg-[#FFC107] hover:bg-[#FFB300] py-1.5 text-xs font-bold text-[#111318] transition-colors cursor-pointer"
                >
                  Hozir buyurtma
                </button>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#111318] dark:text-white">
            Toifalar
          </h2>
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#6B7280] dark:text-[#A0A5AD] hover:text-[#111318] dark:hover:text-white cursor-pointer"
          >
            <span>Barchasi</span>
            <span className="h-5 w-5 rounded-full bg-[#FFC107] text-[#111318] flex items-center justify-center">
              <ArrowRight size={11} />
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
          {DISPLAY_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <motion.button
                key={cat.id}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => setSelectedCategory(active ? 'All' : cat.id)}
                className={`group flex flex-col items-center rounded-2xl bg-white dark:bg-[#171B20] p-3 border transition-all cursor-pointer ${
                  active
                    ? 'border-[#FFC107] ring-2 ring-[#FFC107]/40 bg-[#FFFDF5] dark:bg-[#2A2210] shadow-md'
                    : 'border-[#EAECEF] dark:border-white/[0.06] hover:border-[#D1D5DB] dark:hover:border-white/20 shadow-[0_4px_16px_rgba(15,23,42,0.03)] dark:shadow-black/25'
                }`}
              >
                <div className="w-full h-24 rounded-xl overflow-hidden bg-[#F5F6F8] dark:bg-[#111418]">
                  <FoodImage
                    src={cat.image}
                    alt={cat.label}
                    className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <span className="mt-2.5 font-display text-sm font-bold text-[#111318] dark:text-white">
                  {cat.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* All Dishes Section */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#111318] dark:text-white">
              {selectedCategory === 'All' ? 'Barcha Taomlar' : selectedCategoryLabel}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOnlyPopular((v) => !v)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#6B7280] dark:text-[#A0A5AD] hover:text-[#111318] dark:hover:text-white cursor-pointer"
          >
            <span>{onlyPopular ? 'Barchasini ko‘rsatish' : 'Ommaboplari'}</span>
            <span className="h-5 w-5 rounded-full bg-[#FFC107] text-[#111318] flex items-center justify-center">
              <Sparkles size={11} />
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {visibleDishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      </section>

      {/* Bottom Golden Promo Banner matching reference */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#FFC107] via-[#FFB800] to-[#FFA000] px-6 py-8 sm:px-10 sm:py-10 shadow-lg shadow-[#FFC107]/20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 space-y-3 relative z-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/95">
              <Sparkles size={13} />
              Cheklangan muddatli taklif
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
              20% CHEGIRMA
            </h2>
            <p className="text-sm sm:text-base font-semibold text-[#111318]">
              birinchi buyurtmangiz uchun
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={handlePromoOrder}
                className="inline-flex items-center gap-2 rounded-full bg-[#111318] hover:bg-[#232730] text-white px-6 py-3 text-xs sm:text-sm font-bold shadow-lg transition-colors cursor-pointer"
              >
                <span>Buyurtma berish</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="md:col-span-5 flex items-center justify-center md:justify-end gap-3">
            <FoodImage
              src="https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80"
              alt="Mazali burger"
              className="h-36 w-36 sm:h-44 sm:w-44 rounded-3xl border-4 border-white/40 shadow-xl"
            />
            <FoodImage
              src="https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=500&q=80"
              alt="Qarsildoq kartoshka fri"
              className="hidden sm:block h-32 w-32 rounded-3xl border-4 border-white/40 shadow-xl -ml-6 mt-6"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
