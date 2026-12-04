import React from 'react';
import { motion } from 'framer-motion';
import { Check, Navigation, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/format';

export const OrderConfirmedPage: React.FC = () => {
  const { orders, selectedOrderId, navigate } = useApp();
  const order = orders.find((o) => o.id === selectedOrderId) ?? orders[0];

  return (
    <div className="max-w-lg mx-auto py-8 sm:py-12 text-center space-y-6">
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 16 }}
        className="mx-auto h-28 w-28 rounded-full bg-[#75B943]/15 border border-[#75B943]/30 flex items-center justify-center relative"
      >
        <div className="h-20 w-20 rounded-full bg-[#75B943] text-[#080A0C] flex items-center justify-center shadow-2xl shadow-[#75B943]/35">
          <Check size={40} strokeWidth={3} />
        </div>
      </motion.div>

      <div className="space-y-2">
        <h1 className="font-display text-3xl font-extrabold text-white">Buyurtma tasdiqlandi!</h1>
        <p className="text-sm text-[#A0A5AD]">
          Ajoyib! <span className="text-white font-semibold">{order.restaurantName}</span> restoranidan buyurtmangiz muvaffaqiyatli qabul qilindi.
        </p>
      </div>

      <div className="rounded-3xl bg-[#171B20] border border-white/[0.06] p-5 space-y-3 text-sm text-left">
        <div className="flex items-center justify-between">
          <span className="text-[#A0A5AD]">Buyurtma ID</span>
          <span className="font-mono font-bold text-white">{order.id}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#A0A5AD]">Taxminiy yetkazish vaqti</span>
          <span className="font-semibold text-[#75B943]">{order.estimatedDelivery}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#A0A5AD]">To‘lov usuli</span>
          <span className="text-white">{order.paymentMethodTitle}</span>
        </div>
        <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
          <span className="font-semibold text-white">Jami to‘landi</span>
          <span className="font-display font-bold text-lg text-[#FF8A24]">
            {formatCurrency(order.total)}
          </span>
        </div>
      </div>

      <p className="text-xs text-[#A0A5AD]">
        Buyurtma holati haqida jonli bildirishnomalar va kuzatuv sahifasida xabar olasiz.
      </p>

      <div className="space-y-3 pt-2">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="w-full h-13 rounded-2xl bg-gradient-to-r from-[#FF650D] to-[#FF8A24] hover:brightness-105 text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-xl shadow-[#FF650D]/25 cursor-pointer"
        >
          <ShoppingBag size={18} />
          Xaridni davom ettirish
        </button>

        <button
          type="button"
          onClick={() => navigate('tracking', { orderId: order.id })}
          className="w-full h-13 rounded-2xl bg-[#171B20] border border-white/10 hover:border-[#FF650D]/50 text-white font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <Navigation size={17} className="text-[#FF650D]" />
          Buyurtma holatini ko‘rish
        </button>
      </div>
    </div>
  );
};
