import React, { useState } from 'react';
import {
  Bell,
  ChevronRight,
  CreditCard,
  Edit3,
  HelpCircle,
  LogOut,
  MapPin,
  Plus,
  Settings,
  Tag,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Modal } from '../components/ui/Modal';
import { useApp } from '../context/AppContext';
import { WEEKLY_SPENDING_DATA } from '../data/mockData';

type ProfileSectionModal =
  | null
  | 'edit'
  | 'payments'
  | 'addresses'
  | 'notifications'
  | 'settings'
  | 'help';

export const ProfilePage: React.FC = () => {
  const {
    profile,
    updateProfile,
    orders,
    favoriteRestaurantIds,
    favoriteDishIds,
    addresses,
    addAddress,
    removeAddress,
    selectedAddressId,
    setSelectedAddressId,
    paymentMethods,
    selectedPaymentMethodId,
    setSelectedPaymentMethodId,
    addPaymentMethod,
    notifications,
    markAllNotificationsRead,
    settings,
    updateSettings,
    navigate,
    isLoggedOut,
    logout,
    signBackIn,
    showToast,
  } = useApp();

  const [activeModal, setActiveModal] = useState<ProfileSectionModal>(null);

  const [editName, setEditName] = useState(profile.name);
  const [editEmail, setEditEmail] = useState(profile.email);
  const [editPhone, setEditPhone] = useState(profile.phone);

  const [newAddrLabel, setNewAddrLabel] = useState('');
  const [newAddrStreet, setNewAddrStreet] = useState('');
  const [newAddrCity, setNewAddrCity] = useState('');

  const [newCardLast4, setNewCardLast4] = useState('');
  const [newCardBrand, setNewCardBrand] = useState<'visa' | 'mastercard'>('visa');

  if (isLoggedOut) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-5 rounded-3xl bg-[#171B20] border border-white/[0.06] p-8">
        <div className="h-16 w-16 mx-auto rounded-2xl bg-[#FF650D]/15 text-[#FF650D] flex items-center justify-center">
          <LogOut size={28} />
        </div>
        <h1 className="font-display text-2xl font-bold text-white">Hisobdan chiqdingiz</h1>
        <p className="text-sm text-[#A0A5AD]">
          Buyurtmalaringiz, saqlangan manzillaringiz va sevimlilaringizga kirish uchun qayta kiring.
        </p>
        <button
          type="button"
          onClick={signBackIn}
          className="w-full h-12 rounded-2xl bg-[#FF650D] hover:bg-[#FF8A24] text-sm font-bold text-white cursor-pointer"
        >
          Olivia Wilson sifatida kirish
        </button>
      </div>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: editName.trim() || profile.name,
      email: editEmail.trim() || profile.email,
      phone: editPhone.trim() || profile.phone,
    });
    setActiveModal(null);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrStreet.trim()) return;
    addAddress({
      label: newAddrLabel.trim() || 'Boshqa',
      street: newAddrStreet.trim(),
      cityZip: newAddrCity.trim() || 'Toshkent, 100000',
      isDefault: false,
    });
    setNewAddrLabel('');
    setNewAddrStreet('');
    setNewAddrCity('');
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = newCardLast4.replace(/\D/g, '').slice(-4);
    if (digits.length < 4) return;
    addPaymentMethod({
      brand: newCardBrand,
      title: `${newCardBrand === 'visa' ? 'Visa' : 'Mastercard'} •••• ${digits}`,
      subtitle: 'Amal qilish muddati 08/29',
      last4: digits,
      expiry: '08/29',
      isDefault: false,
    });
    setNewCardLast4('');
  };

  const menuItems = [
    { id: 'payments', label: 'To‘lov usullari', icon: CreditCard, action: () => setActiveModal('payments') },
    { id: 'addresses', label: 'Manzillar', icon: MapPin, action: () => setActiveModal('addresses') },
    {
      id: 'refer',
      label: 'Do‘stlarni taklif qilish',
      icon: UserPlus,
      action: () =>
        showToast('FLAVORO10 taklif kodi nusxalandi!', 'Do‘stlaringizga ulashing va $10 bonus oling', 'info'),
    },
    { id: 'promos', label: 'Promokodlar', icon: Tag, action: () => navigate('offers') },
    { id: 'notifications', label: 'Bildirishnomalar', icon: Bell, action: () => setActiveModal('notifications') },
    { id: 'help', label: 'Yordam markazi', icon: HelpCircle, action: () => setActiveModal('help') },
    { id: 'settings', label: 'Sozlamalar', icon: Settings, action: () => setActiveModal('settings') },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">Profil</h1>
        <button
          type="button"
          onClick={() => {
            setEditName(profile.name);
            setEditEmail(profile.email);
            setEditPhone(profile.phone);
            setActiveModal('edit');
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#171B20] border border-white/10 hover:border-[#FF650D]/50 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          <Edit3 size={14} className="text-[#FF650D]" />
          Profilni tahrirlash
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: User Card + Stats + Analytics */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl bg-[#171B20] border border-white/[0.06] p-5 space-y-5">
            <div className="flex items-center gap-4">
              <img
                src={profile.avatar}
                alt={profile.name}
                className="h-16 w-16 rounded-full object-cover border-2 border-[#FF650D]"
              />
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-white truncate">
                  {profile.name}
                </h2>
                <p className="text-xs text-[#A0A5AD] truncate">{profile.email}</p>
                <p className="text-[11px] text-[#FF8A24] mt-0.5">
                  A’zo bo‘lgan: {profile.memberSince}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-white/[0.06] text-center">
              <div>
                <p className="font-display text-xl font-extrabold text-white">{orders.length}</p>
                <p className="text-xs text-[#A0A5AD]">Buyurtma</p>
              </div>
              <div className="border-x border-white/[0.06]">
                <p className="font-display text-xl font-extrabold text-white">
                  {favoriteRestaurantIds.length + favoriteDishIds.length}
                </p>
                <p className="text-xs text-[#A0A5AD]">Sevimli</p>
              </div>
              <div>
                <p className="font-display text-xl font-extrabold text-white">
                  {addresses.length}
                </p>
                <p className="text-xs text-[#A0A5AD]">Manzil</p>
              </div>
            </div>
          </div>

          {/* Recharts Spending Analytics */}
          <div className="rounded-3xl bg-[#171B20] border border-white/[0.06] p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-display text-sm font-bold text-white">Haftalik xarajatlar</h3>
                <p className="text-[11px] text-[#A0A5AD]">So‘nggi 7 kunlik faollik</p>
              </div>
              <span className="text-xs font-bold text-[#75B943]">Jami $141.03</span>
            </div>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={WEEKLY_SPENDING_DATA} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="flavoroSpend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF650D" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#FF650D" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="day"
                    stroke="#A0A5AD"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#A0A5AD"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111418',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#fff',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="spent"
                    stroke="#FF650D"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#flavoroSpend)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right: Settings & Actions List */}
        <div className="lg:col-span-7 rounded-3xl bg-[#171B20] border border-white/[0.06] divide-y divide-white/[0.06] overflow-hidden">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/[0.03] transition-colors text-left cursor-pointer"
              >
                <span className="flex items-center gap-3.5">
                  <span className="h-9 w-9 rounded-xl bg-[#111418] text-[#A0A5AD] flex items-center justify-center">
                    <Icon size={18} />
                  </span>
                  <span className="text-sm font-medium text-white">{item.label}</span>
                </span>
                <ChevronRight size={17} className="text-[#A0A5AD]" />
              </button>
            );
          })}

          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-red-500/10 transition-colors text-left cursor-pointer"
          >
            <span className="flex items-center gap-3.5">
              <span className="h-9 w-9 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center">
                <LogOut size={18} />
              </span>
              <span className="text-sm font-semibold text-red-400">Chiqish</span>
            </span>
            <ChevronRight size={17} className="text-red-400/70" />
          </button>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        open={activeModal === 'edit'}
        onClose={() => setActiveModal(null)}
        title="Profilni tahrirlash"
        subtitle="O‘zgarishlar LocalStorage xotirasida saqlanadi"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-xs text-[#A0A5AD] mb-1">To‘liq ism</label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-xl bg-[#171B20] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF650D] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A0A5AD] mb-1">Elektron pochta</label>
            <input
              type="email"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              className="w-full rounded-xl bg-[#171B20] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF650D] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A0A5AD] mb-1">Telefon raqami</label>
            <input
              type="tel"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              className="w-full rounded-xl bg-[#171B20] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF650D] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full h-12 rounded-2xl bg-[#FF650D] hover:bg-[#FF8A24] text-sm font-bold text-white cursor-pointer"
          >
            O‘zgarishlarni saqlash
          </button>
        </form>
      </Modal>

      {/* Addresses Modal */}
      <Modal
        open={activeModal === 'addresses'}
        onClose={() => setActiveModal(null)}
        title="Saqlangan manzillar"
        subtitle="Yetkazib berish manzillarini boshqaring"
      >
        <div className="space-y-4">
          <div className="space-y-2.5 max-h-56 overflow-y-auto">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                onClick={() => setSelectedAddressId(addr.id)}
                className={`rounded-2xl p-3.5 border flex items-center justify-between gap-2 cursor-pointer ${
                  addr.id === selectedAddressId
                    ? 'bg-[#FF650D]/15 border-[#FF650D]'
                    : 'bg-[#171B20] border-white/[0.06]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white">{addr.label}</p>
                  <p className="text-xs text-[#A0A5AD] truncate">{addr.street}</p>
                </div>
                {addresses.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeAddress(addr.id);
                    }}
                    aria-label="Manzilni o‘chirish"
                    className="text-[#A0A5AD] hover:text-red-400 p-1 cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleAddAddress} className="space-y-2.5 pt-3 border-t border-white/10">
            <p className="text-xs font-semibold text-white">Yangi manzil qo‘shish</p>
            <input
              type="text"
              placeholder="Nomi (masalan: Sport zal, Ofis)"
              value={newAddrLabel}
              onChange={(e) => setNewAddrLabel(e.target.value)}
              className="w-full rounded-xl bg-[#171B20] border border-white/10 px-3 py-2 text-xs text-white focus:border-[#FF650D] focus:outline-none"
            />
            <input
              type="text"
              required
              placeholder="Ko‘cha, uy va xonadon raqami"
              value={newAddrStreet}
              onChange={(e) => setNewAddrStreet(e.target.value)}
              className="w-full rounded-xl bg-[#171B20] border border-white/10 px-3 py-2 text-xs text-white focus:border-[#FF650D] focus:outline-none"
            />
            <input
              type="text"
              placeholder="Shahar va pochta indeksi"
              value={newAddrCity}
              onChange={(e) => setNewAddrCity(e.target.value)}
              className="w-full rounded-xl bg-[#171B20] border border-white/10 px-3 py-2 text-xs text-white focus:border-[#FF650D] focus:outline-none"
            />
            <button
              type="submit"
              className="w-full h-10 rounded-xl bg-[#FF650D] text-xs font-bold text-white flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus size={14} /> Manzil qo‘shish
            </button>
          </form>
        </div>
      </Modal>

      {/* Payments Modal */}
      <Modal
        open={activeModal === 'payments'}
        onClose={() => setActiveModal(null)}
        title="To‘lov usullari"
        subtitle="Asosiy to‘lov usulini tanlang"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            {paymentMethods.map((pm) => (
              <button
                key={pm.id}
                type="button"
                onClick={() => setSelectedPaymentMethodId(pm.id)}
                className={`w-full text-left rounded-2xl p-3.5 border flex items-center justify-between cursor-pointer ${
                  pm.id === selectedPaymentMethodId
                    ? 'bg-[#FF650D]/15 border-[#FF650D]'
                    : 'bg-[#171B20] border-white/[0.06]'
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-white">{pm.title}</p>
                  <p className="text-xs text-[#A0A5AD]">{pm.subtitle}</p>
                </div>
                {pm.id === selectedPaymentMethodId && (
                  <span className="text-xs font-bold text-[#FF650D]">Asosiy</span>
                )}
              </button>
            ))}
          </div>

          <form onSubmit={handleAddCard} className="pt-3 border-t border-white/10 space-y-2.5">
            <p className="text-xs font-semibold text-white">Karta qo‘shish (Demo)</p>
            <div className="flex gap-2">
              <select
                value={newCardBrand}
                onChange={(e) => setNewCardBrand(e.target.value as 'visa' | 'mastercard')}
                className="rounded-xl bg-[#171B20] border border-white/10 px-3 py-2 text-xs text-white"
              >
                <option value="visa">Visa</option>
                <option value="mastercard">Mastercard</option>
              </select>
              <input
                type="text"
                maxLength={16}
                placeholder="Oxirgi 4 raqam (masalan: 9012)"
                value={newCardLast4}
                onChange={(e) => setNewCardLast4(e.target.value)}
                className="flex-1 rounded-xl bg-[#171B20] border border-white/10 px-3 py-2 text-xs text-white"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#FF650D] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Qo‘shish
              </button>
            </div>
          </form>
        </div>
      </Modal>

      {/* Notifications Modal */}
      <Modal
        open={activeModal === 'notifications'}
        onClose={() => setActiveModal(null)}
        title="Bildirishnomalar"
      >
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="text-xs font-semibold text-[#FF8A24] hover:underline cursor-pointer"
            >
              Barchasini o‘qilgan deb belgilash
            </button>
          </div>
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl p-3.5 border text-xs ${
                n.read ? 'bg-[#171B20] border-white/[0.06]' : 'bg-[#171B20] border-[#FF650D]/40'
              }`}
            >
              <div className="flex justify-between font-bold text-white">
                <span>{n.title}</span>
                <span className="text-[#A0A5AD] font-normal">{n.time}</span>
              </div>
              <p className="text-[#A0A5AD] mt-1">{n.message}</p>
            </div>
          ))}
        </div>
      </Modal>

      {/* Settings Modal */}
      <Modal
        open={activeModal === 'settings'}
        onClose={() => setActiveModal(null)}
        title="Ilova sozlamalari"
        subtitle="Tanlovlaringiz avtomatik saqlanadi"
      >
        <div className="space-y-3">
          {(
            [
              { key: 'pushNotifications', label: 'Push-bildirishnomalar' },
              { key: 'orderUpdatesSms', label: 'Buyurtma holati bo‘yicha SMS xabarlar' },
              { key: 'promoEmails', label: 'Aksiya va chegirmalar haqida xabarlar' },
              { key: 'contactlessDelivery', label: 'Kontaktsiz yetkazib berish' },
              { key: 'ecoPackaging', label: 'Plastik qoshiq-vilkalarsiz (Eko rejim)' },
            ] as const
          ).map((item) => {
            const enabled = settings[item.key];
            return (
              <div
                key={item.key}
                className="flex items-center justify-between rounded-2xl bg-[#171B20] px-4 py-3"
              >
                <span className="text-sm text-white">{item.label}</span>
                <button
                  type="button"
                  onClick={() => updateSettings({ [item.key]: !enabled })}
                  aria-label={`${item.label} ni almashtirish`}
                  className={`h-6 w-11 rounded-full transition-colors p-0.5 cursor-pointer ${
                    enabled ? 'bg-[#FF650D]' : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white transition-transform ${
                      enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </Modal>

      {/* Help Center Modal */}
      <Modal
        open={activeModal === 'help'}
        onClose={() => setActiveModal(null)}
        title="Yordam markazi"
        subtitle="24/7 Flavoro mijozlarni qo‘llab-quvvatlash xizmati"
      >
        <div className="space-y-3 text-xs">
          {[
            {
              q: 'Promokodni qanday qo‘llayman?',
              a: 'Aksiyalar sahifasiga o‘ting yoki savatchada WELCOME50, TASTY40 yoxud FREE15 kodini kiriting.',
            },
            {
              q: 'Taom masalliqlarini moslashtira olamanmi?',
              a: 'Istalgan taomni bosib Taom tafsilotlari sahifasini oching va Qo‘shimchalarni tanlang.',
            },
            {
              q: 'Jonli kuzatuv qanday ishlaydi?',
              a: 'Kuryeringiz harakati va buyurtma bosqichlarini ko‘rish uchun Buyurtmalar yoki Jonli kuzatuv bo‘limini oching.',
            },
          ].map((faq) => (
            <div key={faq.q} className="rounded-2xl bg-[#171B20] p-3.5 space-y-1">
              <p className="font-bold text-white">{faq.q}</p>
              <p className="text-[#A0A5AD]">{faq.a}</p>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};
