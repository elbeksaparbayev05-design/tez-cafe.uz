import { motion } from 'framer-motion';
import { ArrowRight, Flame } from 'lucide-react';

interface PromoBannerProps {
  onOrderPromo: () => void;
}

export function PromoBanner({ onOrderPromo }: PromoBannerProps) {
  return (
    <section id="offers" className="py-6 sm:py-8">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#FFB800] via-[#FFBD0A] to-[#FFC620] shadow-card"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 items-center">
            {/* Left Copy */}
            <div className="md:col-span-6 p-7 sm:p-10 lg:px-12 lg:py-11 relative z-10 text-left">
              <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-white/95">
                <span className="w-5 h-5 rounded-full bg-white/25 flex items-center justify-center">
                  <Flame className="w-3 h-3 text-white fill-white" />
                </span>
                <span>Oson Qafe maxsus taklifi</span>
              </div>

              <h2 className="mt-2.5 text-[34px] sm:text-[42px] lg:text-[46px] font-extrabold text-white leading-[1.08] tracking-tight">
                20% CHEGIRMA
              </h2>

              <p className="mt-1.5 text-[16px] sm:text-[18px] font-bold text-[#171717]">
                birinchi buyurtmangizga
              </p>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={onOrderPromo}
                className="mt-6 h-11 px-6 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-[13px] font-bold inline-flex items-center gap-2.5 shadow-md transition-colors cursor-pointer"
              >
                <span>Buyurtma berish</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>

            {/* Right Burger, Fries & Drink Visual */}
            <div className="md:col-span-6 relative h-[220px] sm:h-[260px] md:h-[290px] flex items-end justify-end overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#FFBD0A] to-transparent z-10 hidden md:block"
              />
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute top-4 right-8 w-40 h-20 text-white/70 z-10 hidden sm:block"
                viewBox="0 0 160 80"
                fill="none"
              >
                <path
                  d="M18 42L8 28M34 30L30 14M135 30L148 18M142 46L156 42"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
              <img
                src="/images/promo-combo-clean.jpg"
                alt="Chizburger, qarsildoq kartoshka fri va muzdek kola kombo to'plami"
                loading="lazy"
                className="w-full h-full object-cover object-center md:object-right scale-105"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
