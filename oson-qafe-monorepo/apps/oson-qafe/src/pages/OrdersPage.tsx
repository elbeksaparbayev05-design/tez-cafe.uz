import React, { useState } from 'react';
import {
  Bike,
  Check,
  ChefHat,
  PackageCheck,
  ReceiptText,
  RotateCcw,
} from 'lucide-react';
import { EmptyState } from '../components/ui/EmptyState';
import { FoodImage } from '../components/ui/FoodImage';
import { Modal } from '../components/ui/Modal';
import { useApp } from '../context/AppContext';
import type { Order, OrderStatus } from '../types';
import { formatCurrency } from '../utils/format';

const STATUS_BADGE: Record<OrderStatus, { label: string; cls: string }> = {
  confirmed: { label: 'Tasdiqlandi', cls: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400' },
  preparing: { label: 'Tayyorlanmoqda', cls: 'bg-[#FFF4CC] text-[#B45309] dark:bg-[#FFC107]/15 dark:text-[#FFC107]' },
  on_the_way: { label: 'Yo‘lda', cls: 'bg-[#DCFCE7] text-[#15803D] dark:bg-[#75B943]/15 dark:text-[#75B943]' },
  delivered: { label: 'Yetkazib berildi', cls: 'bg-[#DCFCE7] text-[#15803D] dark:bg-[#75B943]/15 dark:text-[#75B943]' },
};

export const OrdersPage: React.FC = () => {
  const { orders, navigate, reorder } = useApp();
  const [tab, setTab] = useState<'current' | 'past'>('current');
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);

  const currentOrders = orders.filter((o) => o.status !== 'delivered');
  const pastOrders = orders.filter((o) => o.status === 'delivered');

  const statusSteps: { key: OrderStatus; icon: React.FC<{ size?: number }> }[] = [
    { key: 'confirmed', icon: Check },
    { key: 'preparing', icon: ChefHat },
    { key: 'on_the_way', icon: Bike },
    { key: 'delivered', icon: PackageCheck },
  ];

  const getStepIndex = (status: OrderStatus) => statusSteps.findIndex((s) => s.key === status);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111318] dark:text-white">
            Buyurtmalar
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A0A5AD] mt-1">
            Faol yetkazmalarni kuzating yoki avvalgi sevimli buyurtmalarni takrorlang
          </p>
        </div>

        <div className="inline-flex rounded-full bg-white dark:bg-[#111418] border border-[#EAECEF] dark:border-white/[0.07] p-1 self-start shadow-2xs">
          <button
            type="button"
            onClick={() => setTab('current')}
            className={`rounded-full px-5 py-2 text-xs font-bold transition-colors cursor-pointer ${
              tab === 'current'
                ? 'bg-[#FFC107] text-[#111318]'
                : 'text-[#6B7280] dark:text-[#A0A5AD] hover:text-[#111318] dark:hover:text-white'
            }`}
          >
            Joriy ({currentOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('past')}
            className={`rounded-full px-5 py-2 text-xs font-bold transition-colors cursor-pointer ${
              tab === 'past'
                ? 'bg-[#FFC107] text-[#111318]'
                : 'text-[#6B7280] dark:text-[#A0A5AD] hover:text-[#111318] dark:hover:text-white'
            }`}
          >
            Avvalgi ({pastOrders.length})
          </button>
        </div>
      </div>

      {tab === 'current' ? (
        currentOrders.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title="Hozircha faol buyurtmalar yo‘q"
            description="Buyurtma berganingizda uning jonli holatini shu yerda kuzatishingiz mumkin."
            actionLabel="Menyuni ko‘rish"
            onAction={() => navigate('home')}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {currentOrders.map((order) => {
              const activeIdx = getStepIndex(order.status);
              const badge = STATUS_BADGE[order.status];
              return (
                <div
                  key={order.id}
                  className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] p-5 space-y-5 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <FoodImage
                        src={order.coverImage}
                        alt={order.id}
                        className="h-14 w-14 rounded-2xl shrink-0"
                      />
                      <div>
                        <h3 className="font-display text-base font-bold text-[#111318] dark:text-white">
                          Buyurtma {order.id}
                        </h3>
                        <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD] truncate max-w-[210px]">
                          {order.items.map((i) => i.name).join(', ')}
                        </p>
                        <p className="text-xs text-[#111318] dark:text-white/80 font-medium mt-0.5">
                          {order.estimatedDelivery}
                        </p>
                      </div>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>

                  {/* Horizontal 4-step tracker */}
                  <div className="relative flex items-center justify-between px-2">
                    <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-0.5 bg-[#EAECEF] dark:bg-white/10" />
                    <div
                      style={{ width: `${(activeIdx / 3) * 84}%` }}
                      className="absolute left-6 top-1/2 -translate-y-1/2 h-0.5 bg-[#FFC107] transition-all duration-500"
                    />
                    {statusSteps.map((step, i) => {
                      const Icon = step.icon;
                      const done = i <= activeIdx;
                      return (
                        <div
                          key={step.key}
                          className={`relative z-10 h-9 w-9 rounded-full flex items-center justify-center transition-colors ${
                            done
                              ? 'bg-[#FFC107] text-[#111318] shadow-sm'
                              : 'bg-[#F8F9FB] dark:bg-[#111418] border border-[#E5E7EB] dark:border-white/15 text-[#9CA3AF]'
                          }`}
                        >
                          <Icon size={16} />
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#EAECEF] dark:border-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => setDetailOrder(order)}
                      className="text-xs font-semibold text-[#6B7280] dark:text-[#A0A5AD] hover:text-[#111318] dark:hover:text-white cursor-pointer"
                    >
                      Tafsilotlarni ko‘rish ({order.items.length} ta taom)
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('tracking', { orderId: order.id })}
                      className="rounded-full bg-[#111318] dark:bg-[#FFC107] hover:bg-[#232730] dark:hover:bg-[#FFB300] px-4 py-2 text-xs font-bold text-white dark:text-[#111318] cursor-pointer"
                    >
                      Kuzatish →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : pastOrders.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="Avvalgi buyurtmalar yo‘q"
          description="Yakunlangan buyurtmalar tarixi qayta buyurtma berish uchun shu yerda saqlanadi."
          actionLabel="Menyuni ko‘rish"
          onAction={() => navigate('home')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pastOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <FoodImage
                    src={order.coverImage}
                    alt={order.id}
                    className="h-16 w-16 rounded-2xl shrink-0"
                  />
                  <div>
                    <h3 className="font-display text-base font-bold text-[#111318] dark:text-white">
                      {order.items.map((i) => i.name).join(', ')}
                    </h3>
                    <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD] mt-0.5">
                      {order.id} • {order.createdAt}
                    </p>
                    <div className="flex items-center gap-2.5 mt-1.5">
                      <span className="font-display text-sm font-extrabold text-[#111318] dark:text-white">
                        {formatCurrency(order.total)}
                      </span>
                      <span className="text-xs font-bold text-[#16A34A] dark:text-[#75B943]">
                        Yetkazib berildi
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#EAECEF] dark:border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setDetailOrder(order)}
                  className="text-xs font-semibold text-[#6B7280] dark:text-[#A0A5AD] hover:text-[#111318] dark:hover:text-white cursor-pointer"
                >
                  Buyurtma tafsilotlari
                </button>
                <button
                  type="button"
                  onClick={() => reorder(order)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FFC107] hover:bg-[#FFB300] text-[#111318] px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
                >
                  <RotateCcw size={13} />
                  Qayta buyurtma
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Details Modal */}
      <Modal
        open={Boolean(detailOrder)}
        onClose={() => setDetailOrder(null)}
        title={detailOrder ? `Buyurtma ${detailOrder.id}` : 'Buyurtma tafsilotlari'}
        subtitle={detailOrder ? detailOrder.createdAt : undefined}
      >
        {detailOrder && (
          <div className="space-y-4 text-sm">
            <div className="space-y-2.5">
              {detailOrder.items.map((item) => (
                <div key={item.cartItemId} className="flex justify-between text-xs">
                  <span className="text-[#111318] dark:text-white font-medium">
                    {item.quantity}× {item.name}
                  </span>
                  <span className="text-[#111318] dark:text-white font-bold">
                    {formatCurrency(item.unitTotal * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-[#EAECEF] dark:border-white/[0.08] space-y-1.5 text-xs">
              <div className="flex justify-between text-[#6B7280] dark:text-[#A0A5AD]">
                <span>To‘lov usuli</span>
                <span className="text-[#111318] dark:text-white font-medium">
                  {detailOrder.paymentMethodTitle}
                </span>
              </div>
              <div className="flex justify-between text-[#6B7280] dark:text-[#A0A5AD]">
                <span>Manzil</span>
                <span className="text-[#111318] dark:text-white font-medium">
                  {detailOrder.address.street}
                </span>
              </div>
              <div className="flex justify-between font-bold text-sm text-[#111318] dark:text-white pt-2">
                <span>Jami</span>
                <span>{formatCurrency(detailOrder.total)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const target = detailOrder;
                setDetailOrder(null);
                reorder(target);
              }}
              className="w-full h-11 rounded-full bg-[#FFC107] hover:bg-[#FFB300] text-xs font-bold text-[#111318] cursor-pointer"
            >
              Barchasini qayta buyurtma qilish
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};
