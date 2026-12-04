import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Bike,
  Check,
  Headphones,
  Home,
  MapPin,
  MessageSquare,
  Phone,
  Star,
  Store,
} from 'lucide-react';
import { Modal } from '../components/ui/Modal';
import { useApp } from '../context/AppContext';
import type { OrderStatus } from '../types';

const STATUS_PROGRESS: Record<OrderStatus, { x: number; y: number; title: string; subtitle: string }> = {
  confirmed: {
    x: 24,
    y: 72,
    title: 'Buyurtma tasdiqlandi',
    subtitle: 'Restoran buyurtmangizni ko‘rib chiqmoqda.',
  },
  preparing: {
    x: 42,
    y: 55,
    title: 'Oshpaz taomingizni tayyorlamoqda',
    subtitle: 'Yangi masalliqlar oshxonada pishirilmoqda.',
  },
  on_the_way: {
    x: 64,
    y: 44,
    title: 'Kuryer yo‘lda',
    subtitle: 'Buyurtmangiz yetib kelmoqda. Biroz kuting!',
  },
  delivered: {
    x: 82,
    y: 30,
    title: 'Buyurtma yetkazib berildi!',
    subtitle: 'Eshigingiz oldiga topshirildi. Yoqimli ishtaha!',
  },
};

export const OrderTrackingPage: React.FC = () => {
  const { orders, selectedOrderId, advanceOrderStatus, goBack, showToast } = useApp();
  const [helpOpen, setHelpOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<string[]>([
    'John Doe: Salom! Buyurtmangizni oldim, hozir siz tomonga yo‘lga chiqdim.',
  ]);

  const order = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? orders[0],
    [orders, selectedOrderId],
  );

  const stage = STATUS_PROGRESS[order.status];

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    setChatHistory((prev) => [...prev, `Siz: ${chatMessage.trim()}`]);
    setChatMessage('');
    window.setTimeout(() => {
      setChatHistory((prev) => [...prev, `${order.courier.name}: Tushunarli, rahmat!`]);
    }, 600);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={goBack}
            aria-label="Orqaga"
            className="h-10 w-10 rounded-full bg-[#171B20] border border-white/10 flex items-center justify-center text-white hover:border-white/25 cursor-pointer"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white">Buyurtmani kuzatish</h1>
            <p className="text-xs text-[#A0A5AD]">
              {order.id} • {order.restaurantName}
            </p>
          </div>
        </div>

        {order.status !== 'delivered' && (
          <button
            type="button"
            onClick={() => advanceOrderStatus(order.id)}
            className="rounded-xl bg-[#171B20] border border-[#FF650D]/40 hover:bg-[#FF650D]/15 px-3.5 py-2 text-xs font-semibold text-[#FF8A24] transition-colors cursor-pointer"
          >
            Keyingi bosqichni sinash →
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Map-style Live Tracking Interface */}
        <div className="lg:col-span-7 relative overflow-hidden rounded-3xl bg-[#14181F] border border-white/[0.08] h-80 sm:h-[420px] shadow-2xl">
          {/* Stylized City Map Grid SVG */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="h-full w-full opacity-80"
          >
            <defs>
              <pattern id="cityGrid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path
                  d="M 10 0 L 0 0 0 10"
                  fill="none"
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth="0.35"
                />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="#12161C" />
            <rect width="100" height="100" fill="url(#cityGrid)" />

            {/* Stylized avenues & park block */}
            <rect x="12" y="18" width="22" height="16" rx="2" fill="#16221B" />
            <rect x="52" y="60" width="26" height="18" rx="2" fill="#181D25" />
            <path d="M 0 48 L 100 42" stroke="#1E2530" strokeWidth="2.5" />
            <path d="M 35 0 L 42 100" stroke="#1E2530" strokeWidth="2" />
            <path d="M 72 0 L 68 100" stroke="#1E2530" strokeWidth="1.6" />

            {/* Route Line */}
            <path
              d="M 22 74 Q 44 62 56 48 T 82 30"
              fill="none"
              stroke="#FF650D"
              strokeWidth="1.4"
              strokeDasharray="2.2 1.8"
            />
          </svg>

          {/* Estimated Arrival Floating Pill */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 rounded-2xl bg-[#080A0C]/90 backdrop-blur-md border border-white/10 px-5 py-2.5 text-center shadow-xl">
            <p className="text-[11px] text-[#A0A5AD]">Taxminiy yetib kelish</p>
            <p className="font-display text-lg font-extrabold text-white">
              {order.status === 'delivered' ? 'Yetib keldi' : order.estimatedDelivery}
            </p>
          </div>

          {/* Restaurant Pin */}
          <div
            style={{ left: '22%', top: '74%' }}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
          >
            <div className="h-9 w-9 rounded-full bg-[#171B20] border-2 border-[#FF8A24] text-[#FF8A24] flex items-center justify-center shadow-lg">
              <Store size={16} />
            </div>
            <span className="mt-1 rounded-md bg-[#080A0C]/85 px-2 py-0.5 text-[10px] font-semibold text-white whitespace-nowrap">
              {order.restaurantName}
            </span>
          </div>

          {/* Destination Home Pin */}
          <div
            style={{ left: '82%', top: '30%' }}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
          >
            <div className="h-9 w-9 rounded-full bg-[#FF650D] text-white flex items-center justify-center shadow-lg shadow-[#FF650D]/40">
              <Home size={16} />
            </div>
            <span className="mt-1 rounded-md bg-[#080A0C]/85 px-2 py-0.5 text-[10px] font-semibold text-white whitespace-nowrap">
              Sizning manzilingiz
            </span>
          </div>

          {/* Animated Rider Marker */}
          <motion.div
            animate={{ left: `${stage.x}%`, top: `${stage.y}%` }}
            transition={{ type: 'spring', stiffness: 70, damping: 14 }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
          >
            <div className="relative">
              <span className="absolute inset-0 rounded-full bg-[#75B943]/40 animate-ping" />
              <div className="relative h-10 w-10 rounded-full bg-[#75B943] text-[#080A0C] flex items-center justify-center shadow-xl border-2 border-[#080A0C]">
                <Bike size={18} strokeWidth={2.5} />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Panel: Rider + Timeline + Info */}
        <div className="lg:col-span-5 space-y-4">
          {/* Status Banner */}
          <div className="rounded-3xl bg-[#171B20] border border-white/[0.06] p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-[#75B943]/15 text-[#75B943] flex items-center justify-center shrink-0">
                <Bike size={22} />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-white">{stage.title}</h2>
                <p className="text-xs text-[#A0A5AD]">{stage.subtitle}</p>
              </div>
            </div>

            {/* Courier Card */}
            <div className="rounded-2xl bg-[#111418] border border-white/[0.06] p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={order.courier.avatar}
                  alt={order.courier.name}
                  className="h-11 w-11 rounded-full object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white truncate">{order.courier.name}</p>
                  <div className="flex items-center gap-1.5 text-xs text-[#A0A5AD]">
                    <Star size={12} className="fill-[#FF8A24] text-[#FF8A24]" />
                    <span className="text-white font-medium">{order.courier.rating}</span>
                    <span>• {order.courier.vehicle}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setChatOpen(true)}
                  aria-label="Kuryerga xabar yozish"
                  className="h-9 w-9 rounded-full bg-[#171B20] border border-white/10 flex items-center justify-center text-white hover:border-[#FF650D] cursor-pointer"
                >
                  <MessageSquare size={15} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    showToast(`${order.courier.name} ga qo‘ng‘iroq qilinmoqda`, order.courier.phone, 'info')
                  }
                  aria-label="Kuryerga qo‘ng‘iroq qilish"
                  className="h-9 w-9 rounded-full bg-[#FF650D] text-white flex items-center justify-center hover:bg-[#FF8A24] cursor-pointer"
                >
                  <Phone size={15} />
                </button>
              </div>
            </div>

            {/* Vertical Timeline */}
            <div className="space-y-4 pt-2">
              {order.timeline.map((step, idx) => {
                const isLast = idx === order.timeline.length - 1;
                const isCurrent = step.status === order.status;
                return (
                  <div key={step.status} className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="flex flex-col items-center">
                        <span
                          className={`h-6 w-6 rounded-full flex items-center justify-center text-xs ${
                            step.completed
                              ? isCurrent && order.status !== 'delivered'
                                ? 'bg-[#FF650D] text-white ring-4 ring-[#FF650D]/20'
                                : 'bg-[#75B943] text-[#080A0C]'
                              : 'bg-[#111418] border border-white/15 text-[#A0A5AD]'
                          }`}
                        >
                          {step.completed ? <Check size={13} strokeWidth={3} /> : idx + 1}
                        </span>
                        {!isLast && (
                          <span
                            className={`w-0.5 h-6 mt-1 ${
                              step.completed ? 'bg-[#75B943]/50' : 'bg-white/10'
                            }`}
                          />
                        )}
                      </div>
                      <span
                        className={`text-sm pt-0.5 ${
                          step.completed ? 'font-semibold text-white' : 'text-[#A0A5AD]'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                    <span className="text-xs text-[#A0A5AD] pt-1">{step.time}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Restaurant & Delivery Info */}
          <div className="rounded-3xl bg-[#171B20] border border-white/[0.06] p-4 space-y-2.5 text-xs">
            <div className="flex items-start gap-2.5">
              <Store size={15} className="text-[#FF8A24] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">{order.restaurantName}</p>
                <p className="text-[#A0A5AD]">{order.restaurantAddress}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 pt-2 border-t border-white/[0.06]">
              <MapPin size={15} className="text-[#75B943] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Topshirish manzili ({order.address.label})</p>
                <p className="text-[#A0A5AD]">{order.address.street}</p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="w-full h-12 rounded-2xl bg-[#171B20] border border-white/10 hover:border-[#FF650D]/50 text-sm font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
          >
            <Headphones size={17} className="text-[#FF650D]" />
            Yordam olish
          </button>
        </div>
      </div>

      {/* Rider Chat Modal */}
      <Modal
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        title={`${order.courier.name} bilan chat`}
        subtitle={order.courier.vehicle}
      >
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#171B20] p-3.5 space-y-2 max-h-56 overflow-y-auto text-xs">
            {chatHistory.map((msg, i) => (
              <p
                key={i}
                className={msg.startsWith('Siz:') ? 'text-[#FF8A24] font-medium' : 'text-white'}
              >
                {msg}
              </p>
            ))}
          </div>
          <form onSubmit={handleSendChat} className="flex gap-2">
            <input
              type="text"
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              placeholder="Yetkazish bo‘yicha ko‘rsatma yozing..."
              className="flex-1 rounded-xl bg-[#171B20] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF650D] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#FF650D] px-4 py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              Yuborish
            </button>
          </form>
        </div>
      </Modal>

      {/* Support Modal */}
      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Buyurtma yordami"
        subtitle={`Buyurtma ${order.id}`}
      >
        <div className="space-y-2.5 text-sm">
          {[
            'Kuryerim hozir qayerda?',
            'Yetkazib berish ko‘rsatmalarini o‘zgartirish',
            'Yetishmayotgan yoki noto‘g‘ri taom haqida xabar berish',
          ].map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => {
                setHelpOpen(false);
                showToast('Yordam so‘rovi yuborildi', topic, 'info');
              }}
              className="w-full text-left rounded-2xl bg-[#171B20] border border-white/[0.06] hover:border-[#FF650D]/50 px-4 py-3 text-white cursor-pointer"
            >
              {topic}
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
};
