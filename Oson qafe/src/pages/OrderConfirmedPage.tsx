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
        className="mx-auto h-28 w-28 rounded-full bg-[#DCFCE7] border border-[#BBF7D0] flex items-center justify-center relative"
      >
        <div className="h-20 w-20 rounded-full bg-[#16A34A] text-white flex items-center justify-center shadow-xl shadow-[#16A34A]/25">
          <Check size={40} strokeWidth={3} />
        </div>
      </motion.div>

      <div className="space-y-2">
        <h1 className="font-display text-3xl font-extrabold text-[#111318]">
          Buyurtma tasdiqlandi!
        </h1>
        <p className="text-sm text-[#6B7280]">
          Ajoyib! <span className="text-[#111318] font-semibold">Flavoro Oshxonasi</span> buyurtmangizni muvaffaqiyatli qabul qildi.
        </p>
      </div>

      <div className="rounded-3xl bg-white border border-[#EAECEF] p-5 space-y-3 text-sm text-left shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-[#6B7280]">Buyurtma ID</span>
          <span className="font-mono font-bold text-[#111318]">{order.id}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#6B7280]">Taxminiy yetkazish vaqti</span>
          <span className="font-bold text-[#16A34A]">{order.estimatedDelivery}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#6B7280]">To‘lov usuli</span>
          <span className="text-[#111318] font-medium">{order.paymentMethodTitle}</span>
        </div>
        <div className="pt-3 border-t border-[#EAECEF] flex items-center justify-between">
          <span className="font-bold text-[#111318]">Jami to‘landi</span>
          <span className="font-display font-extrabold text-lg text-[#D97706]">
            {formatCurrency(order.total)}
          </span>
        </div>
      </div>

      <p className="text-xs text-[#6B7280]">
        Buyurtma holati haqida jonli bildirishnomalar va kuzatuv sahifasida xabar olasiz.
      </p>

      <div className="space-y-3 pt-2">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="w-full h-13 rounded-full bg-[#FFC107] hover:bg-[#FFB300] text-[#111318] font-display font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#FFC107]/25 cursor-pointer"
        >
          <ShoppingBag size={18} />
          Xaridni davom ettirish
        </button>

        <button
          type="button"
          onClick={() => navigate('tracking', { orderId: order.id })}
          className="w-full h-13 rounded-full bg-[#111318] hover:bg-[#232730] text-white font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <Navigation size={17} className="text-[#FFC107]" />
          Buyurtma holatini ko‘rish
        </button>
      </div>
    </div>
  );
};
