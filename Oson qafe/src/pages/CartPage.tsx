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
            className="h-10 w-10 rounded-full bg-white border border-[#EAECEF] flex items-center justify-center text-[#111318] hover:border-[#D1D5DB] shadow-2xs cursor-pointer"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#111318]">Buyurtmangiz</h1>
            <p className="text-xs text-[#6B7280]">Taomlar, izoh va chegirmalarni tekshiring</p>
          </div>
        </div>
      </div>

      {cart.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Savatchangiz bo‘sh"
          description="Hali hech qanday taom qo‘shmagansiz. Menyuni ko‘rib chiqing va sevimli taomlaringizni tanlang!"
          actionLabel="Taomlarni ko‘rish"
          onAction={() => navigate('home')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left column: Address + Items + Note */}
          <div className="lg:col-span-7 space-y-4">
            {/* Delivery address card */}
            <div className="rounded-3xl bg-white border border-[#EAECEF] p-4 sm:p-5 space-y-3 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-[#FFF4CC] text-[#D97706] flex items-center justify-center shrink-0">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-[#6B7280]">Yetkazish manzili</p>
                    <p className="font-display text-sm font-bold text-[#111318] mt-0.5">
                      {currentAddress.street}
                    </p>
                    <p className="text-xs text-[#6B7280]">{currentAddress.cityZip}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAddressModalOpen(true)}
                  className="text-xs font-bold text-[#D97706] hover:underline cursor-pointer"
                >
                  O‘zgartirish
                </button>
              </div>

              <div className="pt-3 border-t border-[#EAECEF] flex items-center justify-between text-xs">
                <span className="text-[#111318] font-semibold">20-30 daqiqada yetkaziladi</span>
                <Bike size={16} className="text-[#D97706]" />
              </div>
            </div>

            {/* Cart Items */}
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="rounded-3xl bg-white border border-[#EAECEF] p-4 flex items-center gap-3.5 shadow-xs"
                >
                  <FoodImage
                    src={item.image}
                    alt={item.name}
                    className="h-18 w-18 sm:h-20 sm:w-20 shrink-0 rounded-2xl"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-display text-sm sm:text-base font-bold text-[#111318] truncate">
                          {item.name}
                        </h3>
                        <p className="text-[11px] text-[#6B7280]">Flavoro Oshxonasi</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCartItem(item.cartItemId)}
                        aria-label={`${item.name} ni o‘chirish`}
                        className="text-[#9CA3AF] hover:text-[#EF4444] transition-colors p-1 cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    {item.selectedExtras.length > 0 && (
                      <p className="text-[11px] text-[#D97706] font-medium mt-1 truncate">
                        + {item.selectedExtras.map((e) => e.name).join(', ')}
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-3">
                      <span className="font-display text-sm font-extrabold text-[#111318]">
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

            {/* Kitchen Note */}
            <div className="rounded-2xl bg-white border border-[#EAECEF] p-4 shadow-xs">
              <label
                htmlFor="order-note"
                className="block text-xs font-semibold text-[#6B7280] mb-2"
              >
                Oshxona uchun izoh qoldirish
              </label>
              <input
                id="order-note"
                type="text"
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                placeholder="Qo‘shimcha salfetka, sous alohida, allergiyalar..."
                className="w-full rounded-xl bg-[#F8F9FB] border border-[#EAECEF] focus:border-[#FFC107] px-3.5 py-2.5 text-sm text-[#111318] placeholder-[#9CA3AF] focus:outline-none"
              />
            </div>
          </div>

          {/* Right column: Promo + Summary */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
            {/* Promo Card */}
            <div className="rounded-3xl bg-white border border-[#EAECEF] p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#111318] flex items-center gap-2">
                  <Tag size={15} className="text-[#D97706]" />
                  Promokod
                </span>
                <button
                  type="button"
                  onClick={() => navigate('offers')}
                  className="text-xs font-bold text-[#D97706] hover:underline cursor-pointer"
                >
                  Aksiyalarni ko‘rish
                </button>
              </div>

              {activePromo ? (
                <div className="flex items-center justify-between rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-bold text-[#16A34A]">{activePromo.code}</p>
                    <p className="text-[11px] text-[#6B7280]">{activePromo.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={removePromoCode}
                    className="text-xs font-semibold text-[#111318] hover:underline cursor-pointer"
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
                    placeholder="WELCOME20, TASTY40..."
                    className="flex-1 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] focus:border-[#FFC107] px-3 py-2 text-xs font-mono uppercase text-[#111318] placeholder-[#9CA3AF] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#111318] hover:bg-[#232730] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Qo‘llash
                  </button>
                </form>
              )}

              {promoFeedback && !activePromo && (
                <p className={`text-xs ${promoFeedback.ok ? 'text-[#16A34A]' : 'text-[#D97706]'}`}>
                  {promoFeedback.text}
                </p>
              )}
            </div>

            {/* Pricing Breakdown */}
            <div className="rounded-3xl bg-white border border-[#EAECEF] p-5 space-y-4 shadow-sm">
              <h2 className="font-display text-base font-bold text-[#111318]">Buyurtma hisobi</h2>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-[#6B7280]">
                  <span>Taomlar narxi</span>
                  <span className="text-[#111318] font-semibold">
                    {formatCurrency(pricing.subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#6B7280]">
                  <span>Yetkazib berish haqi</span>
                  <span className="text-[#111318] font-semibold">
                    {pricing.deliveryFee === 0 ? (
                      <span className="text-[#16A34A]">Bepul</span>
                    ) : (
                      formatCurrency(pricing.deliveryFee)
                    )}
                  </span>
                </div>
                {pricing.discount > 0 && (
                  <div className="flex items-center justify-between text-[#16A34A]">
                    <span>Chegirma {activePromo ? `(${activePromo.code})` : ''}</span>
                    <span className="font-bold">-{formatCurrency(pricing.discount)}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-[#EAECEF] flex items-center justify-between">
                  <span className="font-display font-bold text-base text-[#111318]">Jami</span>
                  <span className="font-display font-extrabold text-xl text-[#111318]">
                    {formatCurrency(pricing.total)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('checkout')}
                className="w-full h-13 rounded-full bg-[#FFC107] hover:bg-[#FFB300] text-[#111318] font-display font-bold text-sm sm:text-base shadow-lg shadow-[#FFC107]/25 transition-all cursor-pointer"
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
                    ? 'bg-[#FFFDF5] border-[#FFC107]'
                    : 'bg-[#F8F9FB] border-[#EAECEF] hover:border-[#D1D5DB]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#111318]">{addr.label}</span>
                  {selected && (
                    <span className="text-[11px] font-bold text-[#D97706]">Tanlangan</span>
                  )}
                </div>
                <p className="text-xs mt-1 text-[#111318]">{addr.street}</p>
                <p className="text-xs text-[#6B7280]">{addr.cityZip}</p>
              </button>
            );
          })}
        </div>
      </Modal>
    </div>
  );
};
