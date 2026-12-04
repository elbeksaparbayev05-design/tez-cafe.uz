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
  confirmed: { label: 'Tasdiqlandi', cls: 'bg-sky-500/15 text-sky-400' },
  preparing: { label: 'Tayyorlanmoqda', cls: 'bg-[#FF8A24]/15 text-[#FF8A24]' },
  on_the_way: { label: 'Yo‘lda', cls: 'bg-[#75B943]/15 text-[#75B943]' },
  delivered: { label: 'Yetkazib berildi', cls: 'bg-[#75B943]/15 text-[#75B943]' },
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
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">Buyurtmalar</h1>
          <p className="text-xs sm:text-sm text-[#A0A5AD] mt-1">
            Faol yetkazmalarni kuzating yoki avvalgi sevimli buyurtmalarni takrorlang
          </p>
        </div>

        <div className="inline-flex rounded-2xl bg-[#111418] border border-white/[0.07] p-1 self-start">
          <button
            type="button"
            onClick={() => setTab('current')}
            className={`rounded-xl px-5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'current'
                ? 'bg-[#FF650D] text-white'
                : 'text-[#A0A5AD] hover:text-white'
            }`}
          >
            Joriy ({currentOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('past')}
            className={`rounded-xl px-5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'past' ? 'bg-[#FF650D] text-white' : 'text-[#A0A5AD] hover:text-white'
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
            actionLabel="Restoranlarni ko‘rish"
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
                  className="rounded-3xl bg-[#171B20] border border-white/[0.06] p-5 space-y-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <FoodImage
                        src={order.restaurantImage}
                        alt={order.restaurantName}
                        className="h-14 w-14 rounded-2xl shrink-0"
                      />
                      <div>
                        <h3 className="font-display text-base font-bold text-white">
                          {order.restaurantName}
                        </h3>
                        <p className="text-xs text-[#A0A5AD]">Buyurtma ID: {order.id}</p>
                        <p className="text-xs text-white/80 mt-0.5">{order.estimatedDelivery}</p>
                      </div>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>

                  {/* Horizontal 4-step tracker matching reference */}
                  <div className="relative flex items-center justify-between px-2">
                    <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-0.5 bg-white/10" />
                    <div
                      style={{ width: `${(activeIdx / 3) * 84}%` }}
                      className="absolute left-6 top-1/2 -translate-y-1/2 h-0.5 bg-[#FF650D] transition-all duration-500"
                    />
                    {statusSteps.map((step, i) => {
                      const Icon = step.icon;
                      const done = i <= activeIdx;
                      return (
                        <div
                          key={step.key}
                          className={`relative z-10 h-9 w-9 rounded-full flex items-center justify-center transition-colors ${
                            done
                              ? 'bg-[#FF650D] text-white shadow-md shadow-[#FF650D]/30'
                              : 'bg-[#111418] border border-white/15 text-[#A0A5AD]'
                          }`}
                        >
                          <Icon size={16} />
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => setDetailOrder(order)}
                      className="text-xs font-semibold text-[#A0A5AD] hover:text-white cursor-pointer"
                    >
                      Tafsilotlarni ko‘rish ({order.items.length} ta taom)
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('tracking', { orderId: order.id })}
                      className="rounded-xl bg-[#FF650D] hover:bg-[#FF8A24] px-4 py-2 text-xs font-bold text-white cursor-pointer"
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
              className="rounded-3xl bg-[#171B20] border border-white/[0.06] p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <FoodImage
                    src={order.restaurantImage}
                    alt={order.restaurantName}
                    className="h-16 w-16 rounded-2xl shrink-0"
                  />
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      {order.restaurantName}
                    </h3>
                    <p className="text-xs text-[#A0A5AD] mt-0.5">{order.createdAt}</p>
                    <div className="flex items-center gap-2.5 mt-1.5">
                      <span className="font-display text-sm font-bold text-white">
                        {formatCurrency(order.total)}
                      </span>
                      <span className="text-xs font-semibold text-[#75B943]">Yetkazib berildi</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setDetailOrder(order)}
                  className="text-xs font-semibold text-[#A0A5AD] hover:text-white cursor-pointer"
                >
                  Buyurtma tafsilotlari
                </button>
                <button
                  type="button"
                  onClick={() => reorder(order)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF650D]/15 border border-[#FF650D]/40 hover:bg-[#FF650D] text-[#FF8A24] hover:text-white px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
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
        title={detailOrder?.restaurantName ?? 'Buyurtma tafsilotlari'}
        subtitle={detailOrder ? `${detailOrder.id} • ${detailOrder.createdAt}` : undefined}
      >
        {detailOrder && (
          <div className="space-y-4 text-sm">
            <div className="space-y-2.5">
              {detailOrder.items.map((item) => (
                <div key={item.cartItemId} className="flex justify-between text-xs">
                  <span className="text-white">
                    {item.quantity}× {item.name}
                  </span>
                  <span className="text-white font-semibold">
                    {formatCurrency(item.unitTotal * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-white/[0.08] space-y-1.5 text-xs">
              <div className="flex justify-between text-[#A0A5AD]">
                <span>To‘lov usuli</span>
                <span className="text-white">{detailOrder.paymentMethodTitle}</span>
              </div>
              <div className="flex justify-between text-[#A0A5AD]">
                <span>Manzil</span>
                <span className="text-white">{detailOrder.address.street}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-white pt-2">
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
              className="w-full h-11 rounded-2xl bg-[#FF650D] hover:bg-[#FF8A24] text-xs font-bold text-white cursor-pointer"
            >
              Barchasini qayta buyurtma qilish
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};
