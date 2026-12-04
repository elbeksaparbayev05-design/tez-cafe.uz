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
  green: 'from-[#16301D] via-[#122217] to-[#171B20] border-[#75B943]/30',
  amber: 'from-[#311F10] via-[#1E1712] to-[#171B20] border-[#FF8A24]/30',
  slate: 'from-[#1D2532] via-[#151A22] to-[#171B20] border-white/10',
  orange: 'from-[#33180B] via-[#1F1410] to-[#171B20] border-[#FF650D]/30',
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
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${THEME_STYLES[offer.theme]} border p-5 shadow-xl`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white mb-2.5">
            <Sparkles size={11} className="text-[#FF8A24]" />
            <span>{offer.badge}</span>
          </div>

          <h3 className="font-display text-2xl font-extrabold text-white leading-tight">
            {offer.title}
          </h3>
          <p className="text-lg font-bold text-[#FF8A24] mt-0.5">{offer.highlight}</p>
          <p className="text-xs text-[#A0A5AD] mt-1.5 max-w-xs">{offer.subtitle}</p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-xl bg-[#080A0C]/70 border border-white/15 px-3 py-2 text-xs font-mono font-semibold text-white hover:border-white/30 transition-colors cursor-pointer"
            >
              <span>{offer.code}</span>
              {copied ? <Check size={13} className="text-[#75B943]" /> : <Copy size={13} className="text-[#A0A5AD]" />}
            </button>

            <button
              type="button"
              onClick={handleApply}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                isApplied
                  ? 'bg-[#75B943] text-[#080A0C]'
                  : 'bg-[#FF650D] hover:bg-[#FF8A24] text-white shadow-md shadow-[#FF650D]/25'
              }`}
            >
              {isApplied ? 'Qo‘llanildi ✓' : 'Taklifni qo‘llash'}
            </button>
          </div>
        </div>

        <FoodImage
          src={offer.image}
          alt={offer.title}
          className="h-24 w-24 sm:h-28 sm:w-28 shrink-0 rounded-2xl border border-white/10 shadow-lg"
        />
      </div>

      <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-[#A0A5AD]">
        <span>Min. buyurtma ${offer.minOrder}</span>
        <span className="text-white/80 font-medium">{offer.expiresIn}</span>
      </div>
    </motion.div>
  );
};
