import React, { useState } from 'react';
import { Bell, ChevronDown, MapPin, ShoppingBag, Tag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/format';
import { BrandLogo } from '../ui/BrandLogo';

export const TopBar: React.FC = () => {
  const {
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    navigate,
    cartCount,
    pricing,
    profile,
    notifications,
    unreadNotificationsCount,
    markAllNotificationsRead,
    activePromo,
    isLoggedOut,
    openAuthModal,
  } = useApp();

  const [addrOpen, setAddrOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const currentAddress = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0] ?? null;

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#080A0C]/90 backdrop-blur-md border-b border-[#EAECEF] dark:border-white/[0.06] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Left: Mobile Logo + Address Selector */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="lg:hidden shrink-0">
            <BrandLogo size="sm" showText={false} onClick={() => navigate('home')} />
          </div>

          <div className="relative min-w-0">
            <button
              type="button"
              onClick={() => {
                setAddrOpen((v) => !v);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 rounded-2xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/[0.07] hover:border-[#FFC107] px-3 py-1.5 text-left transition-colors cursor-pointer max-w-[215px] sm:max-w-xs"
            >
              <MapPin size={15} className="text-[#D97706] dark:text-[#FFC107] shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-[#6B7280] dark:text-[#A0A5AD] leading-none">
                  Yetkazish manzili
                </p>
                <p className="text-xs font-bold text-[#111318] dark:text-white truncate mt-0.5">
                  {currentAddress ? currentAddress.street : 'Manzilni kiriting'}
                </p>
              </div>
              <ChevronDown size={14} className="text-[#6B7280] dark:text-[#A0A5AD] shrink-0" />
            </button>

            {addrOpen && (
              <div className="absolute left-0 mt-2 w-72 rounded-2xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 p-2 shadow-xl z-40">
                <p className="px-2.5 py-1.5 text-[11px] font-bold text-[#6B7280] dark:text-[#A0A5AD] uppercase tracking-wider">
                  Saqlangan manzillar
                </p>
                {addresses.length === 0 ? (
                  <p className="px-2.5 py-2 text-xs text-[#6B7280] dark:text-[#A0A5AD]">
                    Hozircha saqlangan manzillar yo‘q.
                  </p>
                ) : (
                  addresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => {
                        setSelectedAddressId(addr.id);
                        setAddrOpen(false);
                      }}
                      className={`w-full text-left rounded-xl px-3 py-2 text-xs transition-colors cursor-pointer ${
                        addr.id === currentAddress?.id
                          ? 'bg-[#FFFDF5] dark:bg-[#FFC107]/15 text-[#111318] dark:text-white border border-[#FFC107]'
                          : 'text-[#6B7280] dark:text-[#A0A5AD] hover:bg-[#F8F9FB] dark:hover:bg-white/5 hover:text-[#111318] dark:hover:text-white'
                      }`}
                    >
                      <p className="font-bold text-[#111318] dark:text-white">{addr.label}</p>
                      <p className="truncate mt-0.5">{addr.street}</p>
                    </button>
                  ))
                )}
                <button
                  type="button"
                  onClick={() => {
                    setAddrOpen(false);
                    navigate('profile');
                  }}
                  className="w-full mt-1 rounded-xl px-3 py-2 text-xs font-bold text-[#D97706] dark:text-[#FFC107] hover:bg-[#FFF9E6] dark:hover:bg-white/5 text-left cursor-pointer"
                >
                  + Profildan manzillarni boshqarish
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {activePromo && (
            <button
              type="button"
              onClick={() => navigate('offers')}
              className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] dark:bg-[#75B943]/15 border border-[#BBF7D0] dark:border-[#75B943]/30 px-3 py-1.5 text-xs font-bold text-[#16A34A] dark:text-[#75B943] hover:bg-[#BBF7D0]/60 dark:hover:bg-[#75B943]/25 transition-colors cursor-pointer"
            >
              <Tag size={13} />
              <span>{activePromo.code} faol</span>
            </button>
          )}

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setAddrOpen(false);
              }}
              aria-label="Bildirishnomalar"
              className="relative h-10 w-10 rounded-full bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/[0.07] hover:border-[#D1D5DB] dark:hover:border-white/20 flex items-center justify-center text-[#111318] dark:text-white transition-colors cursor-pointer"
            >
              <Bell size={18} />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-[#EF4444] ring-2 ring-[#F8F9FB] dark:ring-[#111418]" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 p-3 shadow-xl z-40">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#111318] dark:text-white">
                    Bildirishnomalar
                  </span>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-[11px] font-bold text-[#D97706] dark:text-[#FFC107] hover:underline cursor-pointer"
                  >
                    Barchasini o‘qilgan qilish
                  </button>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-xl p-2.5 text-xs ${
                        n.read
                          ? 'bg-[#F8F9FB] dark:bg-[#111418]/60'
                          : 'bg-[#FFFDF5] dark:bg-[#111418] border border-[#FDE68A] dark:border-[#FFC107]/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#111318] dark:text-white">{n.title}</span>
                        <span className="text-[10px] text-[#6B7280] dark:text-[#A0A5AD] shrink-0">
                          {n.time}
                        </span>
                      </div>
                      <p className="text-[#6B7280] dark:text-[#A0A5AD] mt-1">{n.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Cart Button */}
          <button
            type="button"
            onClick={() => navigate('cart')}
            className="inline-flex items-center gap-2 rounded-full bg-[#FFC107] hover:bg-[#FFB300] px-3.5 py-1.5 text-xs font-bold text-[#111318] shadow-xs transition-colors cursor-pointer"
          >
            <div className="relative">
              <ShoppingBag size={16} />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2 h-4 min-w-[16px] px-1 rounded-full bg-[#111318] text-[10px] font-bold text-white flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="hidden sm:inline">{formatCurrency(pricing.total)}</span>
          </button>

          {/* Avatar shortcut or Kirish button */}
          {isLoggedOut ? (
            <button
              type="button"
              onClick={openAuthModal}
              className="h-9 px-4 rounded-full bg-[#111318] dark:bg-white text-white dark:text-[#111318] text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Kirish
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('profile')}
              aria-label="Profilni ochish"
              className="h-9 w-9 rounded-full overflow-hidden border-2 border-[#FFC107] hover:border-[#F59E0B] transition-colors shrink-0 cursor-pointer"
            >
              <img src={profile.avatar} alt={profile.name} className="h-full w-full object-cover" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
