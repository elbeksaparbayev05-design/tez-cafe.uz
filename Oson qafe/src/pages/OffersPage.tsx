import React, { useState } from 'react';
import { Sparkles, Tag } from 'lucide-react';
import { OfferCard } from '../components/cards/OfferCard';
import { useApp } from '../context/AppContext';
import { PROMO_OFFERS } from '../data/mockData';

export const OffersPage: React.FC = () => {
  const { activePromo, applyPromoCode, removePromoCode, navigate } = useApp();
  const [customCode, setCustomCode] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const exclusiveDeals = PROMO_OFFERS.filter((o) => o.isExclusive);
  const allOtherDeals = PROMO_OFFERS.filter((o) => !o.isExclusive);

  const handleApplyInput = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customCode.trim()) return;
    const res = applyPromoCode(customCode);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setCustomCode('');
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-[#FFF9E6] via-white to-[#FFF5D6] dark:from-[#261D0D] dark:via-[#171B20] dark:to-[#111418] border border-[#FDE68A] dark:border-[#FFC107]/25 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFC107]/25 px-3 py-1 text-xs font-bold text-[#B45309] dark:text-[#FFC107]">
            <Sparkles size={13} /> Maxsus mijoz aksiyalari
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111318] dark:text-white">
            Aksiyalar va Promokodlar
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A0A5AD]">
            Chegirma kodini to‘g‘ridan-to‘g‘ri savatchangizga qo‘llang yoki keyingi buyurtma uchun nusxalab oling.
          </p>
        </div>

        {/* Custom Code Form */}
        <form onSubmit={handleApplyInput} className="w-full md:w-80 space-y-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF]" />
              <input
                type="text"
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value.toUpperCase())}
                placeholder="Promokodni kiriting"
                className="w-full rounded-2xl bg-white dark:bg-[#080A0C] border border-[#E5E7EB] dark:border-white/10 focus:border-[#FFC107] pl-10 pr-3 py-3 text-xs font-mono uppercase text-[#111318] dark:text-white placeholder-[#9CA3AF] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-2xl bg-[#111318] dark:bg-[#FFC107] hover:bg-[#232730] dark:hover:bg-[#FFB300] px-4 py-3 text-xs font-bold text-white dark:text-[#111318] transition-colors cursor-pointer"
            >
              Qo‘llash
            </button>
          </div>
          {feedback && (
            <p className={`text-xs font-medium ${feedback.ok ? 'text-[#16A34A]' : 'text-[#D97706]'}`}>
              {feedback.text}
            </p>
          )}
        </form>
      </section>

      {/* Active Promo Banner */}
      {activePromo && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F0FDF4] dark:bg-[#75B943]/15 border border-[#BBF7D0] dark:border-[#75B943]/35 px-4 py-3.5">
          <div className="text-xs sm:text-sm">
            <span className="font-bold text-[#16A34A] dark:text-[#75B943]">{activePromo.code}</span>{' '}
            <span className="text-[#111318] dark:text-white">hozir savatchangizga qo‘llanilgan</span>{' '}
            <span className="text-[#6B7280] dark:text-[#A0A5AD]">({activePromo.title})</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('cart')}
              className="rounded-full bg-[#16A34A] text-white px-4 py-1.5 text-xs font-bold cursor-pointer"
            >
              Savatchaga o‘tish
            </button>
            <button
              type="button"
              onClick={removePromoCode}
              className="rounded-full bg-white dark:bg-white/10 border border-[#EAECEF] dark:border-white/10 text-[#111318] dark:text-white px-3.5 py-1.5 text-xs font-semibold hover:bg-[#F3F4F6] dark:hover:bg-white/15 cursor-pointer"
            >
              Olib tashlash
            </button>
          </div>
        </div>
      )}

      {/* Exclusive Deals */}
      <section>
        <h2 className="font-display text-lg font-bold text-[#111318] dark:text-white mb-4">
          Eksklyuziv takliflar
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {exclusiveDeals.map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </div>
      </section>

      {/* More Offers */}
      <section>
        <h2 className="font-display text-lg font-bold text-[#111318] dark:text-white mb-4">
          Haftalik chegirmalar
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {allOtherDeals.map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </div>
      </section>
    </div>
  );
};
