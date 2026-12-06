import React from 'react';
import {
  Compass,
  Heart,
  Home,
  MapPin,
  ReceiptText,
  Search,
  ShoppingBag,
  Tag,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { PageRoute } from '../../types';
import { formatCurrency } from '../../utils/format';
import { BrandLogo } from '../ui/BrandLogo';

interface NavItem {
  id: PageRoute;
  label: string;
  icon: React.FC<{ size?: number; className?: string }>;
  badge?: number | string;
}

export const DesktopSidebar: React.FC = () => {
  const {
    route,
    navigate,
    cartCount,
    pricing,
    favoriteDishIds,
    orders,
  } = useApp();

  const activeOrder = orders.find((o) => o.status !== 'delivered');
  const favCount = favoriteDishIds.length;

  const navItems: NavItem[] = [
    { id: 'home', label: 'Asosiy', icon: Home },
    { id: 'search', label: 'Menyu va Qidiruv', icon: Search },
    { id: 'offers', label: 'Aksiyalar', icon: Tag },
    { id: 'favorites', label: 'Sevimlilar', icon: Heart, badge: favCount > 0 ? favCount : undefined },
    { id: 'orders', label: 'Buyurtmalar', icon: ReceiptText },
    { id: 'tracking', label: 'Jonli kuzatuv', icon: Compass, badge: activeOrder ? 'Jonli' : undefined },
    { id: 'profile', label: 'Profil', icon: User },
  ];

  return (
    <aside className="hidden lg:flex lg:w-64 xl:w-72 shrink-0 flex-col justify-between bg-white dark:bg-[#111418] border-r border-[#EAECEF] dark:border-white/[0.06] h-screen sticky top-0 p-5 transition-colors">
      <div>
        <div className="px-2 pb-5 border-b border-[#EAECEF] dark:border-white/[0.06]">
          <BrandLogo size="md" onClick={() => navigate('home')} />
          <p className="text-[11px] text-[#6B7280] dark:text-[#A0A5AD] mt-2">
            Sara fastfud taomlari — tez va issiq yetkazib berish.
          </p>
        </div>

        <nav className="mt-5 space-y-1.5" aria-label="Asosiy navigatsiya">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = route === item.id || (item.id === 'home' && route === 'food');

            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  navigate(
                    item.id,
                    item.id === 'tracking' && activeOrder
                      ? { orderId: activeOrder.id }
                      : undefined,
                  )
                }
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl text-sm transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#FFC107] text-[#111318] font-bold shadow-sm shadow-[#FFC107]/30'
                    : 'text-[#6B7280] dark:text-[#A0A5AD] font-medium hover:text-[#111318] dark:hover:text-white hover:bg-[#F8F9FB] dark:hover:bg-[#171B20]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon size={19} />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      isActive
                        ? 'bg-[#111318] text-white'
                        : item.badge === 'Jonli'
                          ? 'bg-[#DCFCE7] dark:bg-[#75B943]/20 text-[#16A34A] dark:text-[#75B943]'
                          : 'bg-[#F3F4F6] dark:bg-[#171B20] text-[#111318] dark:text-[#A0A5AD]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3">
        {activeOrder && (
          <button
            type="button"
            onClick={() => navigate('tracking', { orderId: activeOrder.id })}
            className="w-full text-left rounded-2xl bg-[#F0FDF4] dark:bg-[#171B20] border border-[#BBF7D0] dark:border-[#75B943]/30 p-3.5 hover:border-[#86EFAC] dark:hover:border-[#75B943]/60 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#16A34A] dark:text-[#75B943]">
                <span className="h-2 w-2 rounded-full bg-[#16A34A] dark:bg-[#75B943] animate-pulse" />
                Buyurtma yo‘lda
              </span>
              <span className="text-[#6B7280] dark:text-[#A0A5AD] font-medium">
                {activeOrder.estimatedDelivery}
              </span>
            </div>
            <p className="text-xs font-bold text-[#111318] dark:text-white mt-1 truncate">
              {activeOrder.id} • {activeOrder.items.length} ta taom
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D97706] dark:text-[#FFC107] mt-1">
              <MapPin size={11} />
              Kuryerni jonli kuzatish →
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => navigate('cart')}
          className="w-full flex items-center justify-between rounded-2xl bg-[#111318] dark:bg-[#171B20] hover:bg-[#1F242D] dark:hover:bg-[#1E232A] border border-transparent dark:border-white/10 p-3.5 text-white shadow-md transition-all cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[#FFC107] text-[#111318] flex items-center justify-center">
              <ShoppingBag size={18} />
            </div>
            <div className="text-left">
              <p className="text-[11px] font-medium text-white/75">Savatchangiz</p>
              <p className="text-sm font-bold">{cartCount} ta mahsulot</p>
            </div>
          </div>
          <span className="font-display font-extrabold text-sm text-[#FFC107]">
            {formatCurrency(pricing.total)}
          </span>
        </button>
      </div>
    </aside>
  );
};
