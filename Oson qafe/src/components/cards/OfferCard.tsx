import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { PromoOffer } from '../../types';
import { FoodImage } from '../ui/FoodImage';

interface OfferCardProps {
  offer: PromoOffer;
}

const THEME_STYLES: Record<PromoOffer['theme'], string> = {
  amber:
    'from-[#FFF9E6] via-[#FFFDF7] to-white border-[#FDE68A] dark:from-[#2C2210] dark:via-[#1C1812] dark:to-[#171B20] dark:border-[#FFC107]/30',
  orange:
    'from-[#FFF5ED] via-[#FFFAF5] to-white border-[#FED7AA] dark:from-[#2E1A10] dark:via-[#1E1612] dark:to-[#171B20] dark:border-[#FF8A24]/30',
  green:
    'from-[#F0FDF4] via-[#F7FEF9] to-white border-[#BBF7D0] dark:from-[#16301D] dark:via-[#122217] dark:to-[#171B20] dark:border-[#75B943]/30',
  slate:
    'from-[#F3F4F6] via-[#F9FAFB] to-white border-[#E5E7EB] dark:from-[#1D2532] dark:via-[#151A22] dark:to-[#171B20] dark:border-white/10',
};

export const OfferCard: React.FC<OfferCardProps> = ({ offer }) => {
  const { activePromo, applyPromoCode, showToast } = useApp();
  const [copied, setCopied] = useState(false);

  const isApplied = activePromo?.code === offer.code;

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(offer.code).catch(() => undefined);
    }
    setCopied(true);
    showToast(`${offer.code} kodi nusxalandi`, 'Buyurtmani rasmiylashtirishda kiriting yoki qo‘llang', 'info');
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleApply = () => {
    const res = applyPromoCode(offer.code);
    if (!res.ok) {
      showToast('Deyarli tayyor!', res.message, 'warning');
    }
  };

  return (
    <motion.div
      whileHover={{ y: -3 }}
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${THEME_STYLES[offer.theme]} border p-5 shadow-sm`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-white/10 border border-[#EAECEF] dark:border-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#111318] dark:text-white mb-2.5 shadow-2xs">
            <Sparkles size={11} className="text-[#F59E0B]" />
            <span>{offer.badge}</span>
          </div>

          <h3 className="font-display text-2xl font-extrabold text-[#111318] dark:text-white leading-tight">
            {offer.title}
          </h3>
          <p className="text-base font-bold text-[#D97706] dark:text-[#FFC107] mt-0.5">
            {offer.highlight}
          </p>
          <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD] mt-1.5 max-w-xs">
            {offer.subtitle}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#080A0C]/70 border border-[#E5E7EB] dark:border-white/15 px-3 py-2 text-xs font-mono font-bold text-[#111318] dark:text-white hover:border-[#111318]/30 dark:hover:border-white/30 transition-colors cursor-pointer"
            >
              <span>{offer.code}</span>
              {copied ? (
                <Check size={13} className="text-[#16A34A]" />
              ) : (
                <Copy size={13} className="text-[#6B7280] dark:text-[#A0A5AD]" />
              )}
            </button>

            <button
              type="button"
              onClick={handleApply}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                isApplied
                  ? 'bg-[#16A34A] text-white'
                  : 'bg-[#FFC107] hover:bg-[#FFB300] text-[#111318] shadow-xs'
              }`}
            >
              {isApplied ? 'Qo‘llanildi ✓' : 'Taklifni qo‘llash'}
            </button>
          </div>
        </div>

        <FoodImage
          src={offer.image}
          alt={offer.title}
          className="h-24 w-24 sm:h-28 sm:w-28 shrink-0 rounded-2xl border border-white dark:border-white/10 shadow-md"
        />
      </div>

      <div className="mt-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between text-[11px] text-[#6B7280] dark:text-[#A0A5AD]">
        <span>Min. buyurtma ${offer.minOrder}</span>
        <span className="text-[#111318] dark:text-white/90 font-semibold">{offer.expiresIn}</span>
      </div>
    </motion.div>
  );
};
