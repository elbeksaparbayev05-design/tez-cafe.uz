import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Clock,
  Flame,
  ListFilter,
  Utensils,
} from 'lucide-react';

interface HeroSectionProps {
  onOrderNow: () => void;
  onExploreMenu: () => void;
  onClaimDeal: () => void;
}

export function HeroSection({
  onOrderNow,
  onExploreMenu,
  onClaimDeal,
}: HeroSectionProps) {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#FAFAF7] pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20"
    >
      {/* Subtle diagonal soft-cream ribbon behind hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <svg
          className="absolute right-0 top-0 h-full w-full lg:w-[68%] text-white/75"
          viewBox="0 0 900 560"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M360 -40C240 160 180 340 60 560H900V-40H360Z"
            fill="#F4F3EE"
            opacity="0.65"
          />
        </svg>

        {/* Bold Warm Yellow Curved Sweep on the Right */}
        <svg
          className="absolute right-[-40px] sm:right-0 bottom-[-10px] w-[360px] sm:w-[540px] lg:w-[640px] h-[340px] sm:h-[460px] lg:h-[520px]"
          viewBox="0 0 640 520"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M110 520C185 370 295 255 470 165C555 121 610 68 640 10V520H110Z"
            fill="url(#heroYellowGrad)"
          />
          <defs>
            <linearGradient
              id="heroYellowGrad"
              x1="150"
              y1="520"
              x2="620"
              y2="40"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFB800" />
              <stop offset="100%" stopColor="#FFC928" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-6">
          {/* LEFT COLUMN */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="lg:col-span-6 text-left"
          >
            <h1 className="text-[40px] sm:text-[50px] lg:text-[56px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#171717]">
              Mazali taom,
              <br />
              oson{' '}
              <span
                className="font-script text-[#FFB800] font-normal text-[46px] sm:text-[56px] lg:text-[64px] inline-block -rotate-2 ml-1"
                style={{ fontFamily: 'var(--font-script)' }}
              >
                tanlov
              </span>
            </h1>

            <p className="mt-4 sm:mt-5 text-[15px] sm:text-[16px] leading-relaxed text-[#858585] max-w-[420px]">
              Oson Qafe oshxonasidan yangi va mazali taomlarni to‘g‘ridan-to‘g‘ri
              eshigingizgacha tez yetkazib beramiz.
            </p>

            {/* CTA Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={onOrderNow}
                className="h-12 px-6 rounded-full bg-[#FFB800] hover:bg-[#FFC928] text-[#171717] text-[14px] font-bold inline-flex items-center gap-2.5 shadow-sm transition-colors cursor-pointer"
              >
                <span>Buyurtma berish</span>
                <span className="w-5 h-5 rounded-full border border-[#171717]/60 flex items-center justify-center">
                  <ArrowRight className="w-3 h-3 text-[#171717]" strokeWidth={2.5} />
                </span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={onExploreMenu}
                className="h-12 px-6 rounded-full bg-white hover:bg-[#F5F4EF] border border-[#E7E7E0] text-[#171717] text-[14px] font-semibold inline-flex items-center gap-2.5 shadow-xs transition-colors cursor-pointer"
              >
                <span>Menyuni ko&apos;rish</span>
                <ListFilter className="w-4 h-4 text-[#171717]/75" />
              </motion.button>
            </div>

            {/* 3 Statistics Row */}
            <div className="mt-9 sm:mt-11 flex flex-wrap items-center gap-6 sm:gap-9">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FFB800]/18 flex items-center justify-center shrink-0">
                  <Utensils className="w-4 h-4 text-[#FFB800]" strokeWidth={2.4} />
                </div>
                <div>
                  <div className="text-[15px] font-extrabold text-[#171717] leading-tight">
                    500+
                  </div>
                  <div className="text-[11px] font-medium text-[#858585]">
                    Kunlik buyurtma
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FFB800]/18 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-[#FFB800]" strokeWidth={2.4} />
                </div>
                <div>
                  <div className="text-[15px] font-extrabold text-[#171717] leading-tight">
                    30 daq
                  </div>
                  <div className="text-[11px] font-medium text-[#858585]">
                    Tez yetkazish
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FFB800]/18 flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4 text-[#FFB800]" strokeWidth={2.4} />
                </div>
                <div>
                  <div className="text-[15px] font-extrabold text-[#171717] leading-tight">
                    100%
                  </div>
                  <div className="text-[11px] font-medium text-[#858585]">
                    Yuqori sifat
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* RIGHT COLUMN: Pasta Plate + Floating Hot Deal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="lg:col-span-6 relative flex items-center justify-center py-2 sm:py-4"
          >
            <div className="relative w-[240px] h-[240px] min-[380px]:w-[280px] min-[380px]:h-[280px] sm:w-[380px] sm:h-[380px] lg:w-[440px] lg:h-[440px]">
              {/* Subtle floating decorative food accents */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                aria-hidden="true"
                className="hidden sm:flex absolute -left-8 top-20 w-8 h-8 rounded-full bg-white shadow-card items-center justify-center"
              >
                <span className="w-4 h-4 rounded-full bg-[#C85A32]/85 border-2 border-[#E6B89C]" />
              </motion.div>

              <motion.div
                animate={{ y: [0, 7, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                aria-hidden="true"
                className="hidden sm:flex absolute -left-5 bottom-16 w-11 h-11 rounded-full bg-white shadow-card items-center justify-center"
              >
                <span className="w-7 h-7 rounded-full bg-[#E53935] flex items-center justify-center">
                  <span className="w-4 h-4 rounded-full border-2 border-[#FFCDD2]/80" />
                </span>
              </motion.div>

              <motion.div
                animate={{ rotate: [0, 8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                aria-hidden="true"
                className="hidden sm:block absolute -right-4 top-20 w-8 h-5 rounded-full bg-[#4CAF50] rotate-45 shadow-sm"
              />

              {/* Main Circular Pasta Plate */}
              <div className="w-full h-full rounded-full bg-white p-2 sm:p-3 shadow-floating overflow-hidden">
                <img
                  src="/images/hero-pasta.jpg"
                  alt="Cherri pomidor va rayhonli mazali rigatoni pasta"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>

              {/* Floating Hot Deal Card */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.45 }}
                className="absolute -bottom-3 right-0 sm:bottom-2 sm:-right-2 bg-white rounded-[18px] p-3 sm:p-4 w-[166px] sm:w-[204px] shadow-floating border border-[#F0F0EB]"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#171717]">
                  <Flame className="w-3.5 h-3.5 text-[#FFB800] fill-[#FFB800]" />
                  <span>Qaynoq taklif</span>
                </div>
                <div className="mt-1 text-[17px] sm:text-[19px] font-extrabold text-[#171717] leading-tight">
                  20% CHEGIRMA
                </div>
                <div className="mt-0.5 text-[11px] text-[#858585]">
                  Birinchi buyurtmangizga
                </div>
                <button
                  type="button"
                  onClick={onClaimDeal}
                  className="mt-3 w-full h-8 rounded-full bg-[#FFB800] hover:bg-[#FFC928] text-[#171717] text-[11px] font-bold transition-colors cursor-pointer"
                >
                  Buyurtma berish
                </button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
