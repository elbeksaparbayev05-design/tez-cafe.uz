import React, { useState } from 'react';
import {
  ArrowLeft,
  Bike,
  MapPin,
  ShoppingBag,
  Tag,
  Trash2,
} from 'lucide-react';
import { EmptyState } from '../components/ui/EmptyState';
import { FoodImage } from '../components/ui/FoodImage';
import { Modal } from '../components/ui/Modal';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/format';

export const CartPage: React.FC = () => {
  const {
    cart,
    pricing,
    orderNote,
    setOrderNote,
    updateCartQuantity,
    removeCartItem,
    activePromo,
    applyPromoCode,
    removePromoCode,
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    navigate,
    goBack,
  } = useApp();

  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [addressModalOpen, setAddressModalOpen] = useState(false);

  const currentAddress = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const res = applyPromoCode(promoInput);
    setPromoFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setPromoInput('');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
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
            <h1 className="font-display text-2xl font-extrabold text-white">Buyurtmangiz</h1>
            <p className="text-xs text-[#A0A5AD]">Taomlar, izoh va chegirmalarni tekshiring</p>
          </div>
        </div>
      </div>

      {cart.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Savatchangiz bo‘sh"
          description="Hali hech qanday taom qo‘shmagansiz. Mashhur restoranlarni ko‘rib chiqing va sevimli taomlaringizni tanlang!"
          actionLabel="Taomlarni ko‘rish"
          onAction={() => navigate('home')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left column: Address + Items + Note */}
          <div className="lg:col-span-7 space-y-4">
            {/* Delivery address card */}
            <div className="rounded-3xl bg-[#171B20] border border-white/[0.06] p-4 sm:p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-[#FF650D]/15 text-[#FF650D] flex items-center justify-center shrink-0">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-[#A0A5AD]">Yetkazish manzili</p>
                    <p className="font-display text-sm font-bold text-white mt-0.5">
                      {currentAddress.street}
                    </p>
                    <p className="text-xs text-[#A0A5AD]">{currentAddress.cityZip}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAddressModalOpen(true)}
                  className="text-xs font-semibold text-[#FF650D] hover:text-[#FF8A24] cursor-pointer"
                >
                  O‘zgartirish
                </button>
              </div>

              <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
                <span className="text-white font-medium">30-40 daqiqada yetkaziladi</span>
                <Bike size={16} className="text-[#FF8A24]" />
              </div>
            </div>

            {/* Cart Items */}
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="rounded-3xl bg-[#171B20] border border-white/[0.06] p-4 flex items-center gap-3.5"
                >
                  <FoodImage
                    src={item.image}
                    alt={item.name}
                    className="h-18 w-18 sm:h-20 sm:w-20 shrink-0 rounded-2xl"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-display text-sm sm:text-base font-bold text-white truncate">
                          {item.name}
                        </h3>
                        <p className="text-[11px] text-[#A0A5AD]">{item.restaurantName}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCartItem(item.cartItemId)}
                        aria-label={`${item.name} ni o‘chirish`}
                        className="text-[#A0A5AD] hover:text-red-400 transition-colors p-1 cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    {item.selectedExtras.length > 0 && (
                      <p className="text-[11px] text-[#FF8A24] mt-1 truncate">
                        + {item.selectedExtras.map((e) => e.name).join(', ')}
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-3">
                      <span className="font-display text-sm font-bold text-white">
                        {formatCurrency(item.unitTotal * item.quantity)}
                      </span>
                      <QuantityStepper
                        quantity={item.quantity}
                        onDecrement={() => updateCartQuantity(item.cartItemId, -1)}
                        onIncrement={() => updateCartQuantity(item.cartItemId, 1)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Restaurant Note */}
            <div className="rounded-2xl bg-[#171B20] border border-white/[0.06] p-4">
              <label
                htmlFor="order-note"
                className="block text-xs font-semibold text-[#A0A5AD] mb-2"
              >
                Restoran uchun izoh qoldirish
              </label>
              <input
                id="order-note"
                type="text"
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                placeholder="Qo‘shimcha salfetka, sous alohida, allergiyalar..."
                className="w-full rounded-xl bg-[#111418] border border-white/[0.07] focus:border-[#FF650D] px-3.5 py-2.5 text-sm text-white placeholder-[#A0A5AD]/70 focus:outline-none"
              />
            </div>
          </div>

          {/* Right column: Promo + Summary */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
            {/* Promo Card */}
            <div className="rounded-3xl bg-[#171B20] border border-white/[0.06] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white flex items-center gap-2">
                  <Tag size={15} className="text-[#FF650D]" />
                  Promokod
                </span>
                <button
                  type="button"
                  onClick={() => navigate('offers')}
                  className="text-xs font-semibold text-[#FF8A24] hover:underline cursor-pointer"
                >
                  Aksiyalarni ko‘rish
                </button>
              </div>

              {activePromo ? (
                <div className="flex items-center justify-between rounded-2xl bg-[#75B943]/15 border border-[#75B943]/30 px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-bold text-[#75B943]">{activePromo.code}</p>
                    <p className="text-[11px] text-[#A0A5AD]">{activePromo.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={removePromoCode}
                    className="text-xs font-semibold text-white/80 hover:text-white cursor-pointer"
                  >
                    Olib tashlash
                  </button>
                </div>
              ) : (
                <form onSubmit={handlePromoSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="WELCOME50, TASTY40..."
                    className="flex-1 rounded-xl bg-[#111418] border border-white/10 focus:border-[#FF650D] px-3 py-2 text-xs font-mono uppercase text-white placeholder-[#A0A5AD] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#FF650D] hover:bg-[#FF8A24] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Qo‘llash
                  </button>
                </form>
              )}

              {promoFeedback && !activePromo && (
                <p className={`text-xs ${promoFeedback.ok ? 'text-[#75B943]' : 'text-[#FF8A24]'}`}>
                  {promoFeedback.text}
                </p>
              )}
            </div>

            {/* Pricing Breakdown */}
            <div className="rounded-3xl bg-[#171B20] border border-white/[0.06] p-5 space-y-4">
              <h2 className="font-display text-base font-bold text-white">Buyurtma hisobi</h2>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-[#A0A5AD]">
                  <span>Taomlar narxi</span>
                  <span className="text-white font-medium">
                    {formatCurrency(pricing.subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#A0A5AD]">
                  <span>Yetkazib berish haqi</span>
                  <span className="text-white font-medium">
                    {pricing.deliveryFee === 0 ? (
                      <span className="text-[#75B943]">Bepul</span>
                    ) : (
                      formatCurrency(pricing.deliveryFee)
                    )}
                  </span>
                </div>
                {pricing.discount > 0 && (
                  <div className="flex items-center justify-between text-[#75B943]">
                    <span>Chegirma {activePromo ? `(${activePromo.code})` : ''}</span>
                    <span className="font-semibold">-{formatCurrency(pricing.discount)}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between">
                  <span className="font-display font-bold text-base text-white">Jami</span>
                  <span className="font-display font-extrabold text-xl text-white">
                    {formatCurrency(pricing.total)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('checkout')}
                className="w-full h-13 rounded-2xl bg-gradient-to-r from-[#FF650D] to-[#FF8A24] hover:brightness-105 text-white font-display font-bold text-sm sm:text-base shadow-xl shadow-[#FF650D]/25 transition-all cursor-pointer"
              >
                To‘lovga o‘tish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Address Modal */}
      <Modal
        open={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        title="Yetkazish manzilini tanlang"
        subtitle="Saqlangan manzillaringizdan birini belgilang"
      >
        <div className="space-y-2.5">
          {addresses.map((addr) => {
            const selected = addr.id === currentAddress.id;
            return (
              <button
                key={addr.id}
                type="button"
                onClick={() => {
                  setSelectedAddressId(addr.id);
                  setAddressModalOpen(false);
                }}
                className={`w-full text-left rounded-2xl p-4 border transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#FF650D]/15 border-[#FF650D] text-white'
                    : 'bg-[#171B20] border-white/[0.07] text-[#A0A5AD] hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-white">{addr.label}</span>
                  {selected && (
                    <span className="text-[11px] font-bold text-[#FF650D]">Tanlangan</span>
                  )}
                </div>
                <p className="text-xs mt-1 text-white/90">{addr.street}</p>
                <p className="text-xs text-[#A0A5AD]">{addr.cityZip}</p>
              </button>
            );
          })}
        </div>
      </Modal>
    </div>
  );
};
