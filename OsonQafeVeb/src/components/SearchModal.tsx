import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, Star, X } from 'lucide-react';
import { CATEGORIES } from '../data/menuData';
import type { Dish } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  dishes: Dish[];
  onClose: () => void;
  onSelectDish: (dish: Dish) => void;
}

export function SearchModal({
  isOpen,
  dishes,
  onClose,
  onSelectDish,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [isOpen]);

  const handleClose = () => {
    setQuery('');
    onClose();
  };

  const normalized = query.trim().toLowerCase();
  const filtered = dishes.filter((d) => {
    const catName =
      CATEGORIES.find((c) => c.id === d.category)?.name.toLowerCase() ?? '';
    return (
      d.name.toLowerCase().includes(normalized) ||
      d.category.toLowerCase().includes(normalized) ||
      catName.includes(normalized) ||
      d.ingredients.some((i) => i.toLowerCase().includes(normalized))
    );
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-14 sm:pt-20 px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-[#171717]/40 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            className="relative z-10 w-full max-w-[600px] bg-white rounded-[22px] shadow-2xl border border-[#F0F0EB] overflow-hidden"
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#F0F0EB]">
              <Search className="w-5 h-5 text-[#FFB800] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Burger, pitsa, pasta, salat qidirish..."
                className="flex-1 text-sm text-[#171717] placeholder:text-[#858585] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleClose}
                aria-label="Qidiruvni yopish"
                className="w-8 h-8 rounded-full bg-[#FAFAF7] hover:bg-[#F0F0EB] flex items-center justify-center text-[#171717] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[380px] overflow-y-auto p-4 space-y-2.5">
              {filtered.length === 0 ? (
                <p className="text-center py-8 text-sm text-[#858585]">
                  &ldquo;{query}&rdquo; bo‘yicha taom topilmadi. Burger, pitsa
                  yoki pasta deb qidirib ko‘ring.
                </p>
              ) : (
                filtered.map((dish) => {
                  const catLabel =
                    CATEGORIES.find((c) => c.id === dish.category)?.name ??
                    dish.category;
                  return (
                    <div
                      key={dish.id}
                      onClick={() => {
                        handleClose();
                        onSelectDish(dish);
                      }}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-2xl hover:bg-[#FAFAF7] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={dish.image}
                          alt={dish.name}
                          className="w-14 h-14 rounded-xl object-cover bg-[#F9F9F6] shrink-0"
                        />
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-[#171717] truncate">
                            {dish.name}
                          </h4>
                          <div className="flex items-center gap-2 text-xs text-[#858585] mt-0.5">
                            <span className="inline-flex items-center gap-1 text-[#171717] font-semibold">
                              <Star className="w-3 h-3 text-[#FFB800] fill-[#FFB800]" />
                              {dish.rating.toFixed(1)}
                            </span>
                            <span>•</span>
                            <span>{catLabel}</span>
                            <span>•</span>
                            <span className="font-bold text-[#171717]">
                              ${dish.price.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleClose();
                          onSelectDish(dish);
                        }}
                        className="h-8 px-3.5 rounded-full bg-[#FFB800] hover:bg-[#FFC928] text-[#171717] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        <span>Ko&apos;rish</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
