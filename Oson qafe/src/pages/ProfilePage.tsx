import React, { useState } from 'react';
import {
  Bell,
  ChevronRight,
  CreditCard,
  Edit3,
  HelpCircle,
  LogOut,
  MapPin,
  Moon,
  Plus,
  Settings,
  Sun,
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

  const isDark = settings.theme === 'dark';

  if (isLoggedOut) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-5 rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] p-8 shadow-sm">
        <div className="h-16 w-16 mx-auto rounded-2xl bg-[#FFF4CC] dark:bg-[#FFC107]/15 text-[#D97706] dark:text-[#FFC107] flex items-center justify-center">
          <LogOut size={28} />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#111318] dark:text-white">
          Hisobdan chiqdingiz
        </h1>
        <p className="text-sm text-[#6B7280] dark:text-[#A0A5AD]">
          Buyurtmalaringiz, saqlangan manzillaringiz va sevimlilaringizga kirish uchun qayta kiring.
        </p>
        <button
          type="button"
          onClick={signBackIn}
          className="w-full h-12 rounded-full bg-[#FFC107] hover:bg-[#FFB300] text-sm font-bold text-[#111318] cursor-pointer"
        >
          Kirish / Ro‘yxatdan o‘tish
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
        showToast('OSONQAFE10 taklif kodi nusxalandi!', 'Do‘stlaringizga ulashing va $10 bonus oling', 'info'),
    },
    { id: 'promos', label: 'Promokodlar', icon: Tag, action: () => navigate('offers') },
    { id: 'notifications', label: 'Bildirishnomalar', icon: Bell, action: () => setActiveModal('notifications') },
    { id: 'help', label: 'Yordam markazi', icon: HelpCircle, action: () => setActiveModal('help') },
    {
      id: 'settings',
      label: 'Sozlamalar',
      icon: Settings,
      badge: isDark ? 'Qora fon' : 'Oq fon',
      action: () => setActiveModal('settings'),
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111318] dark:text-white">
          Profil
        </h1>
        <button
          type="button"
          onClick={() => {
            setEditName(profile.name);
            setEditEmail(profile.email);
            setEditPhone(profile.phone);
            setActiveModal('edit');
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 hover:border-[#FFC107] px-4 py-2 text-xs font-bold text-[#111318] dark:text-white shadow-2xs cursor-pointer"
        >
          <Edit3 size={14} className="text-[#D97706] dark:text-[#FFC107]" />
          Profilni tahrirlash
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: User Card + Stats + Analytics */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] p-5 space-y-5 shadow-xs">
            <div className="flex items-center gap-4">
              <img
                src={profile.avatar}
                alt={profile.name}
                className="h-16 w-16 rounded-full object-cover border-2 border-[#FFC107]"
              />
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-[#111318] dark:text-white truncate">
                  {profile.name}
                </h2>
                <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD] truncate">
                  {profile.email}
                </p>
                <p className="text-[11px] font-semibold text-[#D97706] dark:text-[#FFC107] mt-0.5">
                  A’zo bo‘lgan: {profile.memberSince}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-[#EAECEF] dark:border-white/[0.06] text-center">
              <div>
                <p className="font-display text-xl font-extrabold text-[#111318] dark:text-white">
                  {orders.length}
                </p>
                <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD]">Buyurtma</p>
              </div>
              <div className="border-x border-[#EAECEF] dark:border-white/[0.06]">
                <p className="font-display text-xl font-extrabold text-[#111318] dark:text-white">
                  {favoriteDishIds.length}
                </p>
                <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD]">Sevimli</p>
              </div>
              <div>
                <p className="font-display text-xl font-extrabold text-[#111318] dark:text-white">
                  {addresses.length}
                </p>
                <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD]">Manzil</p>
              </div>
            </div>
          </div>

          {/* Recharts Spending Analytics */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-display text-sm font-bold text-[#111318] dark:text-white">
                  Haftalik xarajatlar
                </h3>
                <p className="text-[11px] text-[#6B7280] dark:text-[#A0A5AD]">
                  So‘nggi 7 kunlik faollik
                </p>
              </div>
              <span className="text-xs font-bold text-[#16A34A] dark:text-[#75B943]">
                Jami $124.54
              </span>
            </div>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={WEEKLY_SPENDING_DATA} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="osonQafeSpendTheme" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FFC107" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#FFC107" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="day"
                    stroke={isDark ? '#A0A5AD' : '#9CA3AF'}
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke={isDark ? '#A0A5AD' : '#9CA3AF'}
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#111418' : '#FFFFFF',
                      borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#EAECEF',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: isDark ? '#FFFFFF' : '#111318',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="spent"
                    stroke="#F59E0B"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#osonQafeSpendTheme)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right: Settings & Actions List */}
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] divide-y divide-[#EAECEF] dark:divide-white/[0.06] overflow-hidden shadow-xs">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-[#F8F9FB] dark:hover:bg-white/[0.03] transition-colors text-left cursor-pointer"
              >
                <span className="flex items-center gap-3.5">
                  <span className="h-9 w-9 rounded-xl bg-[#F3F4F6] dark:bg-[#111418] text-[#111318] dark:text-[#A0A5AD] flex items-center justify-center">
                    <Icon size={18} />
                  </span>
                  <span className="text-sm font-semibold text-[#111318] dark:text-white">
                    {item.label}
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  {'badge' in item && item.badge && (
                    <span className="rounded-full bg-[#FFF4CC] dark:bg-[#FFC107]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#B45309] dark:text-[#FFC107]">
                      {item.badge}
                    </span>
                  )}
                  <ChevronRight size={17} className="text-[#9CA3AF]" />
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors text-left cursor-pointer"
          >
            <span className="flex items-center gap-3.5">
              <span className="h-9 w-9 rounded-xl bg-red-50 dark:bg-red-500/10 text-[#EF4444] flex items-center justify-center">
                <LogOut size={18} />
              </span>
              <span className="text-sm font-bold text-[#EF4444]">Chiqish</span>
            </span>
            <ChevronRight size={17} className="text-[#EF4444]/60" />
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
            <label className="block text-xs text-[#6B7280] dark:text-[#A0A5AD] mb-1">
              To‘liq ism
            </label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-xl bg-[#F8F9FB] dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 px-3.5 py-2.5 text-sm text-[#111318] dark:text-white focus:border-[#FFC107] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#6B7280] dark:text-[#A0A5AD] mb-1">
              Elektron pochta
            </label>
            <input
              type="email"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              className="w-full rounded-xl bg-[#F8F9FB] dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 px-3.5 py-2.5 text-sm text-[#111318] dark:text-white focus:border-[#FFC107] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#6B7280] dark:text-[#A0A5AD] mb-1">
              Telefon raqami
            </label>
            <input
              type="tel"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              className="w-full rounded-xl bg-[#F8F9FB] dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 px-3.5 py-2.5 text-sm text-[#111318] dark:text-white focus:border-[#FFC107] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full h-12 rounded-full bg-[#FFC107] hover:bg-[#FFB300] text-sm font-bold text-[#111318] cursor-pointer"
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
                    ? 'bg-[#FFFDF5] dark:bg-[#FFC107]/15 border-[#FFC107]'
                    : 'bg-[#F8F9FB] dark:bg-[#171B20] border-[#EAECEF] dark:border-white/[0.06]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#111318] dark:text-white">{addr.label}</p>
                  <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD] truncate">
                    {addr.street}
                  </p>
                </div>
                {addresses.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeAddress(addr.id);
                    }}
                    aria-label="Manzilni o‘chirish"
                    className="text-[#9CA3AF] hover:text-[#EF4444] p-1 cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddAddress}
            className="space-y-2.5 pt-3 border-t border-[#EAECEF] dark:border-white/10"
          >
            <p className="text-xs font-bold text-[#111318] dark:text-white">
              Yangi manzil qo‘shish
            </p>
            <input
              type="text"
              placeholder="Nomi (masalan: Sport zal, Ofis)"
              value={newAddrLabel}
              onChange={(e) => setNewAddrLabel(e.target.value)}
              className="w-full rounded-xl bg-[#F8F9FB] dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 px-3 py-2 text-xs text-[#111318] dark:text-white focus:border-[#FFC107] focus:outline-none"
            />
            <input
              type="text"
              required
              placeholder="Ko‘cha, uy va xonadon raqami"
              value={newAddrStreet}
              onChange={(e) => setNewAddrStreet(e.target.value)}
              className="w-full rounded-xl bg-[#F8F9FB] dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 px-3 py-2 text-xs text-[#111318] dark:text-white focus:border-[#FFC107] focus:outline-none"
            />
            <input
              type="text"
              placeholder="Shahar va pochta indeksi"
              value={newAddrCity}
              onChange={(e) => setNewAddrCity(e.target.value)}
              className="w-full rounded-xl bg-[#F8F9FB] dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 px-3 py-2 text-xs text-[#111318] dark:text-white focus:border-[#FFC107] focus:outline-none"
            />
            <button
              type="submit"
              className="w-full h-10 rounded-full bg-[#FFC107] text-xs font-bold text-[#111318] flex items-center justify-center gap-1 cursor-pointer"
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
                    ? 'bg-[#FFFDF5] dark:bg-[#FFC107]/15 border-[#FFC107]'
                    : 'bg-[#F8F9FB] dark:bg-[#171B20] border-[#EAECEF] dark:border-white/[0.06]'
                }`}
              >
                <div>
                  <p className="text-sm font-bold text-[#111318] dark:text-white">{pm.title}</p>
                  <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD]">{pm.subtitle}</p>
                </div>
                {pm.id === selectedPaymentMethodId && (
                  <span className="text-xs font-bold text-[#D97706] dark:text-[#FFC107]">
                    Asosiy
                  </span>
                )}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleAddCard}
            className="pt-3 border-t border-[#EAECEF] dark:border-white/10 space-y-2.5"
          >
            <p className="text-xs font-bold text-[#111318] dark:text-white">
              Karta qo‘shish (Demo)
            </p>
            <div className="flex gap-2">
              <select
                value={newCardBrand}
                onChange={(e) => setNewCardBrand(e.target.value as 'visa' | 'mastercard')}
                className="rounded-xl bg-[#F8F9FB] dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 px-3 py-2 text-xs text-[#111318] dark:text-white"
              >
                <option value="visa">Visa</option>
                <option value="mastercard">Mastercard</option>
              </select>
              <input
                type="text"
                maxLength={16}
                placeholder="Oxirgi 4 raqam (9012)"
                value={newCardLast4}
                onChange={(e) => setNewCardLast4(e.target.value)}
                className="flex-1 rounded-xl bg-[#F8F9FB] dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 px-3 py-2 text-xs text-[#111318] dark:text-white"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#FFC107] px-4 py-2 text-xs font-bold text-[#111318] cursor-pointer"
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
              className="text-xs font-bold text-[#D97706] dark:text-[#FFC107] hover:underline cursor-pointer"
            >
              Barchasini o‘qilgan deb belgilash
            </button>
          </div>
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl p-3.5 border text-xs ${
                n.read
                  ? 'bg-[#F8F9FB] dark:bg-[#171B20] border-[#EAECEF] dark:border-white/[0.06]'
                  : 'bg-[#FFFDF5] dark:bg-[#171B20] border-[#FDE68A] dark:border-[#FFC107]/40'
              }`}
            >
              <div className="flex justify-between font-bold text-[#111318] dark:text-white">
                <span>{n.title}</span>
                <span className="text-[#6B7280] dark:text-[#A0A5AD] font-normal">{n.time}</span>
              </div>
              <p className="text-[#6B7280] dark:text-[#A0A5AD] mt-1">{n.message}</p>
            </div>
          ))}
        </div>
      </Modal>

      {/* Settings Modal with Light/Dark Theme Switcher */}
      <Modal
        open={activeModal === 'settings'}
        onClose={() => setActiveModal(null)}
        title="Ilova sozlamalari"
        subtitle="Tanlovlaringiz avtomatik saqlanadi"
      >
        <div className="space-y-4">
          {/* Oq fon / Qora fon Selector */}
          <div className="rounded-2xl bg-[#F8F9FB] dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.08] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#111318] dark:text-white">
                Ekran mavzusi (Fon)
              </span>
              <span className="text-[11px] font-semibold text-[#6B7280] dark:text-[#A0A5AD]">
                {isDark ? 'Qora fon faol' : 'Oq fon faol'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  updateSettings({ theme: 'light' });
                  showToast('Oq fon yoqildi', undefined, 'info');
                }}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs font-bold border transition-all cursor-pointer ${
                  !isDark
                    ? 'bg-[#FFC107] border-[#FFC107] text-[#111318] shadow-sm'
                    : 'bg-[#111418] border-white/10 text-[#A0A5AD] hover:text-white'
                }`}
              >
                <Sun size={15} />
                <span>Oq fon</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  updateSettings({ theme: 'dark' });
                  showToast('Qora fon yoqildi', undefined, 'info');
                }}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs font-bold border transition-all cursor-pointer ${
                  isDark
                    ? 'bg-[#FFC107] border-[#FFC107] text-[#111318] shadow-sm'
                    : 'bg-white border-[#EAECEF] text-[#6B7280] hover:text-[#111318]'
                }`}
              >
                <Moon size={15} />
                <span>Qora fon</span>
              </button>
            </div>
          </div>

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
                  className="flex items-center justify-between rounded-2xl bg-[#F8F9FB] dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] px-4 py-3"
                >
                  <span className="text-sm font-medium text-[#111318] dark:text-white">
                    {item.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateSettings({ [item.key]: !enabled })}
                    aria-label={`${item.label} ni almashtirish`}
                    className={`h-6 w-11 rounded-full transition-colors p-0.5 cursor-pointer ${
                      enabled ? 'bg-[#FFC107]' : 'bg-[#D1D5DB] dark:bg-white/15'
                    }`}
                  >
                    <span
                      className={`block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                        enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>

      {/* Help Center Modal */}
      <Modal
        open={activeModal === 'help'}
        onClose={() => setActiveModal(null)}
        title="Yordam markazi"
        subtitle="24/7 Oson Qafe mijozlarni qo‘llab-quvvatlash xizmati"
      >
        <div className="space-y-3 text-xs">
          {[
            {
              q: 'Promokodni qanday qo‘llayman?',
              a: 'Aksiyalar sahifasiga o‘ting yoki savatchada WELCOME20, TASTY40 yoxud FREE15 kodini kiriting.',
            },
            {
              q: 'Taom masalliqlarini moslashtira olamanmi?',
              a: 'Istalgan taomni bosib Taom tafsilotlari sahifasini oching va Qo‘shimchalarni tanlang.',
            },
            {
              q: 'Jonli kuzatuv qanday ishlaydi?',
              a: 'Kuryeringiz harakati va buyurtma bosqichlarini ko‘rish uchun Buyurtmalar yoki Kuzatuv bo‘limini oching.',
            },
          ].map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl bg-[#F8F9FB] dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] p-3.5 space-y-1"
            >
              <p className="font-bold text-[#111318] dark:text-white">{faq.q}</p>
              <p className="text-[#6B7280] dark:text-[#A0A5AD]">{faq.a}</p>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};
