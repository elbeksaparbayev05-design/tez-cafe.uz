import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { CATEGORIES } from '../data/menuData';
import type { CategoryId, Dish } from '../types';

interface CategoriesSectionProps {
  dishes: Dish[];
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  onViewAll: () => void;
}

export function CategoriesSection({
  dishes,
  selectedCategory,
  onSelectCategory,
  onViewAll,
}: CategoriesSectionProps) {
  return (
    <section id="categories" className="py-10 sm:py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[#171717]">
            Oson Qafe kategoriyalari
          </h2>
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#171717] hover:text-[#FFB800] transition-colors cursor-pointer"
          >
            <span>Barchasi</span>
            <span className="w-4 h-4 rounded-full bg-[#FFB800] flex items-center justify-center">
              <ChevronRight className="w-3 h-3 text-white" strokeWidth={3} />
            </span>
          </button>
        </div>

        {/* 6 Horizontal Category Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
          {CATEGORIES.map((category, index) => {
            const isActive = selectedCategory === category.id;
            const liveCount = dishes.filter((d) => d.category === category.id).length;
            return (
              <motion.button
                key={category.id}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3, delay: index * 0.04 }}
                whileHover={{ y: -4 }}
                onClick={() =>
                  onSelectCategory(isActive ? 'all' : category.id)
                }
                className={`group relative bg-white rounded-[18px] p-3.5 pb-4 text-center border transition-all cursor-pointer shadow-card hover:shadow-card-hover ${
                  isActive
                    ? 'border-[#FFB800] ring-2 ring-[#FFB800]/30'
                    : 'border-[#F0F0EB]'
                }`}
              >
                <div className="relative h-24 sm:h-28 w-full rounded-[14px] bg-[#FAF9F5] overflow-hidden flex items-center justify-center">
                  <div className="absolute -top-6 w-24 h-24 rounded-full bg-[#FFB800]/10 group-hover:scale-110 transition-transform duration-300" />
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    className={`relative z-10 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                      category.id === 'drinks' ? '' : 'mix-blend-multiply'
                    }`}
                  />
                </div>
                <div className="mt-3 text-[14px] font-bold text-[#171717]">
                  {category.name}
                </div>
                <div className="text-[11px] font-medium text-[#858585] mt-0.5">
                  {liveCount} ta taom
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
