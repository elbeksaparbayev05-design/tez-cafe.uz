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
  } = useApp();

  const [addrOpen, setAddrOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const currentAddress = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EAECEF]">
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
              className="flex items-center gap-2 rounded-2xl bg-[#F8F9FB] border border-[#EAECEF] hover:border-[#FFC107] px-3 py-1.5 text-left transition-colors cursor-pointer max-w-[215px] sm:max-w-xs"
            >
              <MapPin size={15} className="text-[#D97706] shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-[#6B7280] leading-none">
                  Yetkazish manzili
                </p>
                <p className="text-xs font-bold text-[#111318] truncate mt-0.5">
                  {currentAddress.street}
                </p>
              </div>
              <ChevronDown size={14} className="text-[#6B7280] shrink-0" />
            </button>

            {addrOpen && (
              <div className="absolute left-0 mt-2 w-72 rounded-2xl bg-white border border-[#EAECEF] p-2 shadow-xl z-40">
                <p className="px-2.5 py-1.5 text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">
                  Saqlangan manzillar
                </p>
                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => {
                      setSelectedAddressId(addr.id);
                      setAddrOpen(false);
                    }}
                    className={`w-full text-left rounded-xl px-3 py-2 text-xs transition-colors cursor-pointer ${
                      addr.id === currentAddress.id
                        ? 'bg-[#FFFDF5] text-[#111318] border border-[#FFC107]'
                        : 'text-[#6B7280] hover:bg-[#F8F9FB] hover:text-[#111318]'
                    }`}
                  >
                    <p className="font-bold text-[#111318]">{addr.label}</p>
                    <p className="truncate mt-0.5">{addr.street}</p>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setAddrOpen(false);
                    navigate('profile');
                  }}
                  className="w-full mt-1 rounded-xl px-3 py-2 text-xs font-bold text-[#D97706] hover:bg-[#FFF9E6] text-left cursor-pointer"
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
              className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] border border-[#BBF7D0] px-3 py-1.5 text-xs font-bold text-[#16A34A] hover:bg-[#BBF7D0]/60 transition-colors cursor-pointer"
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
              className="relative h-10 w-10 rounded-full bg-[#F8F9FB] border border-[#EAECEF] hover:border-[#D1D5DB] flex items-center justify-center text-[#111318] transition-colors cursor-pointer"
            >
              <Bell size={18} />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-[#EF4444] ring-2 ring-[#F8F9FB]" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white border border-[#EAECEF] p-3 shadow-xl z-40">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#111318]">Bildirishnomalar</span>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-[11px] font-bold text-[#D97706] hover:underline cursor-pointer"
                  >
                    Barchasini o‘qilgan qilish
                  </button>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-xl p-2.5 text-xs ${
                        n.read ? 'bg-[#F8F9FB]' : 'bg-[#FFFDF5] border border-[#FDE68A]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#111318]">{n.title}</span>
                        <span className="text-[10px] text-[#6B7280] shrink-0">{n.time}</span>
                      </div>
                      <p className="text-[#6B7280] mt-1">{n.message}</p>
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

          {/* Avatar shortcut */}
          <button
            type="button"
            onClick={() => navigate('profile')}
            aria-label="Profilni ochish"
            className="h-9 w-9 rounded-full overflow-hidden border-2 border-[#FFC107] hover:border-[#F59E0B] transition-colors shrink-0 cursor-pointer"
          >
            <img src={profile.avatar} alt={profile.name} className="h-full w-full object-cover" />
          </button>
        </div>
      </div>
    </header>
  );
};
