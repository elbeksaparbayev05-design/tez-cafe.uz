import React, { useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  Check,
  CreditCard,
  Lock,
  MapPin,
  Plus,
  ShieldCheck,
  Smartphone,
  User,
} from 'lucide-react';
import { Modal } from '../components/ui/Modal';
import { useApp } from '../context/AppContext';
import type { PaymentBrand } from '../types';
import { formatCurrency } from '../utils/format';

function PaymentBrandBadge({ brand }: { brand: PaymentBrand }) {
  if (brand === 'visa') {
    return (
      <span className="h-9 w-13 rounded-lg bg-[#1A2D5A] text-white font-display font-extrabold text-xs flex items-center justify-center tracking-wider">
        VISA
      </span>
    );
  }
  if (brand === 'mastercard') {
    return (
      <span className="h-9 w-13 rounded-lg bg-[#111318] flex items-center justify-center">
        <span className="h-4 w-4 rounded-full bg-[#EB001B] -mr-1.5 opacity-90" />
        <span className="h-4 w-4 rounded-full bg-[#F79E1B] opacity-90" />
      </span>
    );
  }
  if (brand === 'paypal') {
    return (
      <span className="h-9 w-13 rounded-lg bg-[#003087] text-white font-display font-extrabold text-[11px] flex items-center justify-center">
        PayPal
      </span>
    );
  }
  if (brand === 'applepay') {
    return (
      <span className="h-9 w-13 rounded-lg bg-[#111318] text-white font-semibold text-xs flex items-center justify-center gap-0.5">
        <Smartphone size={12} /> Pay
      </span>
    );
  }
  return (
    <span className="h-9 w-13 rounded-lg bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center">
      <Banknote size={18} />
    </span>
  );
}

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    pricing,
    profile,
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    paymentMethods,
    selectedPaymentMethodId,
    setSelectedPaymentMethodId,
    addPaymentMethod,
    placeOrder,
    goBack,
    navigate,
    showToast,
  } = useApp();

  const [contactName, setContactName] = useState(profile.name);
  const [contactPhone, setContactPhone] = useState(profile.phone);
  const [processing, setProcessing] = useState(false);

  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [cardBrand, setCardBrand] = useState<'visa' | 'mastercard'>('visa');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = cardNumber.replace(/\D/g, '');
    if (digits.length < 4) {
      showToast('Kamida 4 ta karta raqamini kiriting', undefined, 'warning');
      return;
    }
    const last4 = digits.slice(-4);
    addPaymentMethod({
      brand: cardBrand,
      title: `${cardBrand === 'visa' ? 'Visa' : 'Mastercard'} •••• ${last4}`,
      subtitle: `Amal qilish muddati ${cardExpiry || '12/29'}`,
      last4,
      expiry: cardExpiry || '12/29',
      isDefault: false,
    });
    setCardNumber('');
    setCardExpiry('');
    setCardModalOpen(false);
  };

  const handlePayNow = () => {
    if (cart.length === 0) {
      navigate('home');
      return;
    }
    setProcessing(true);
    window.setTimeout(() => {
      const order = placeOrder(selectedAddress.id, selectedPaymentMethodId);
      setProcessing(false);
      if (order) {
        navigate('order-confirmed', { orderId: order.id });
      }
    }, 900);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={goBack}
          aria-label="Savatchaga qaytish"
          className="h-10 w-10 rounded-full bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 flex items-center justify-center text-[#111318] dark:text-white hover:border-[#D1D5DB] shadow-2xs cursor-pointer"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#111318] dark:text-white">
            Rasmiylashtirish va To‘lov
          </h1>
          <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD]">
            Namoyish rejimidagi to‘lov — haqiqiy mablag‘ yechilmaydi
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* Delivery Address */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] p-5 space-y-3 shadow-xs">
            <h2 className="font-display text-base font-bold text-[#111318] dark:text-white flex items-center gap-2">
              <MapPin size={17} className="text-[#D97706] dark:text-[#FFC107]" />
              Yetkazib berish manzili
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {addresses.map((addr) => {
                const selected = addr.id === selectedAddress.id;
                return (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`text-left rounded-2xl p-3.5 border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#FFFDF5] dark:bg-[#FFC107]/12 border-[#FFC107] ring-1 ring-[#FFC107]'
                        : 'bg-[#F8F9FB] dark:bg-[#111418] border-[#EAECEF] dark:border-white/[0.06] hover:border-[#D1D5DB]'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#111318] dark:text-white">{addr.label}</p>
                    <p className="text-xs text-[#111318] dark:text-white/85 mt-1 truncate">
                      {addr.street}
                    </p>
                    <p className="text-[11px] text-[#6B7280] dark:text-[#A0A5AD] truncate">
                      {addr.cityZip}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Contact Info */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] p-5 space-y-3 shadow-xs">
            <h2 className="font-display text-base font-bold text-[#111318] dark:text-white flex items-center gap-2">
              <User size={17} className="text-[#D97706] dark:text-[#FFC107]" />
              Aloqa ma’lumotlari
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[#6B7280] dark:text-[#A0A5AD] mb-1">
                  To‘liq ism
                </label>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full rounded-xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 focus:border-[#FFC107] px-3.5 py-2.5 text-sm text-[#111318] dark:text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#6B7280] dark:text-[#A0A5AD] mb-1">
                  Telefon raqami
                </label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full rounded-xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 focus:border-[#FFC107] px-3.5 py-2.5 text-sm text-[#111318] dark:text-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#111318] dark:text-white flex items-center gap-2">
                <CreditCard size={17} className="text-[#D97706] dark:text-[#FFC107]" />
                To‘lov usullari
              </h2>
              <button
                type="button"
                onClick={() => setCardModalOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#D97706] dark:text-[#FFC107] hover:underline cursor-pointer"
              >
                <Plus size={14} /> Yangi karta qo‘shish
              </button>
            </div>

            <div className="space-y-2.5">
              {paymentMethods.map((method) => {
                const selected = method.id === selectedPaymentMethodId;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setSelectedPaymentMethodId(method.id)}
                    className={`w-full flex items-center justify-between rounded-2xl p-3.5 border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#FFFDF5] dark:bg-[#FFC107]/10 border-[#FFC107] ring-1 ring-[#FFC107]'
                        : 'bg-[#F8F9FB] dark:bg-[#111418] border-[#EAECEF] dark:border-white/[0.06] hover:border-[#D1D5DB]'
                    }`}
                  >
                    <div className="flex items-center gap-3 text-left">
                      <PaymentBrandBadge brand={method.brand} />
                      <div>
                        <p className="text-sm font-bold text-[#111318] dark:text-white">
                          {method.title}
                        </p>
                        <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD]">
                          {method.subtitle}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`h-5 w-5 rounded-full border flex items-center justify-center ${
                        selected
                          ? 'bg-[#FFC107] border-[#FFC107] text-[#111318]'
                          : 'border-[#D1D5DB] dark:border-white/25 bg-white dark:bg-transparent'
                      }`}
                    >
                      {selected && <Check size={12} strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Order Summary + Pay Now */}
        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] p-5 sm:p-6 space-y-5 lg:sticky lg:top-24 shadow-sm">
          <h2 className="font-display text-lg font-bold text-[#111318] dark:text-white">
            Buyurtma tafsiloti
          </h2>

          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.cartItemId} className="flex items-center justify-between text-xs">
                <div className="min-w-0 pr-3">
                  <p className="text-[#111318] dark:text-white font-semibold truncate">
                    {item.quantity}× {item.name}
                  </p>
                  {item.selectedExtras.length > 0 && (
                    <p className="text-[11px] text-[#6B7280] dark:text-[#A0A5AD] truncate">
                      {item.selectedExtras.map((e) => e.name).join(', ')}
                    </p>
                  )}
                </div>
                <span className="text-[#111318] dark:text-white font-bold shrink-0">
                  {formatCurrency(item.unitTotal * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#EAECEF] dark:border-white/[0.08] space-y-2 text-sm">
            <div className="flex justify-between text-[#6B7280] dark:text-[#A0A5AD]">
              <span>Taomlar narxi</span>
              <span className="text-[#111318] dark:text-white font-medium">
                {formatCurrency(pricing.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-[#6B7280] dark:text-[#A0A5AD]">
              <span>Yetkazib berish haqi</span>
              <span className="text-[#111318] dark:text-white font-medium">
                {pricing.deliveryFee === 0 ? 'Bepul' : formatCurrency(pricing.deliveryFee)}
              </span>
            </div>
            {pricing.discount > 0 && (
              <div className="flex justify-between text-[#16A34A] dark:text-[#75B943] font-semibold">
                <span>Chegirma</span>
                <span>-{formatCurrency(pricing.discount)}</span>
              </div>
            )}
            <div className="pt-3 border-t border-[#EAECEF] dark:border-white/[0.08] flex items-center justify-between">
              <span className="font-display font-bold text-[#111318] dark:text-white">
                To‘lanadigan summa
              </span>
              <span className="font-display text-2xl font-extrabold text-[#111318] dark:text-white">
                {formatCurrency(pricing.total)}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handlePayNow}
            className="w-full h-13 rounded-full bg-[#FFC107] hover:bg-[#FFB300] disabled:opacity-60 text-[#111318] font-display font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-[#FFC107]/25 cursor-pointer"
          >
            <Lock size={17} />
            {processing ? 'Buyurtma tasdiqlanmoqda...' : `Hozir to‘lash • ${formatCurrency(pricing.total)}`}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#6B7280] dark:text-[#A0A5AD]">
            <ShieldCheck size={14} className="text-[#16A34A] dark:text-[#75B943]" />
            Demo rejim: Simulyatsiya qilingan to‘lov tasdiqlanishi
          </p>
        </div>
      </div>

      {/* Add Card Modal */}
      <Modal
        open={cardModalOpen}
        onClose={() => setCardModalOpen(false)}
        title="Yangi karta qo‘shish"
        subtitle="Brauzer xotirasida demo karta saqlanadi"
      >
        <form onSubmit={handleAddCard} className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            {(['visa', 'mastercard'] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setCardBrand(b)}
                className={`rounded-xl py-2.5 text-xs font-bold uppercase border cursor-pointer ${
                  cardBrand === b
                    ? 'bg-[#FFFDF5] dark:bg-[#FFC107]/15 border-[#FFC107] text-[#111318] dark:text-white'
                    : 'bg-[#F8F9FB] dark:bg-[#171B20] border-[#EAECEF] dark:border-white/10 text-[#6B7280] dark:text-[#A0A5AD]'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
          <div>
            <label className="block text-xs text-[#6B7280] dark:text-[#A0A5AD] mb-1">
              Karta raqami (Demo)
            </label>
            <input
              type="text"
              maxLength={19}
              required
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder="4242 4242 4242 1234"
              className="w-full rounded-xl bg-[#F8F9FB] dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 px-3.5 py-2.5 text-sm text-[#111318] dark:text-white focus:border-[#FFC107] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#6B7280] dark:text-[#A0A5AD] mb-1">
              Amal qilish muddati
            </label>
            <input
              type="text"
              maxLength={5}
              value={cardExpiry}
              onChange={(e) => setCardExpiry(e.target.value)}
              placeholder="10/29"
              className="w-full rounded-xl bg-[#F8F9FB] dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 px-3.5 py-2.5 text-sm text-[#111318] dark:text-white focus:border-[#FFC107] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full h-12 rounded-full bg-[#FFC107] hover:bg-[#FFB300] text-sm font-bold text-[#111318] cursor-pointer"
          >
            Kartani saqlash
          </button>
        </form>
      </Modal>
    </div>
  );
};
