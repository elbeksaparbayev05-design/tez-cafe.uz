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
    favoriteRestaurantIds,
    favoriteDishIds,
    orders,
  } = useApp();

  const activeOrder = orders.find((o) => o.status !== 'delivered');
  const favCount = favoriteRestaurantIds.length + favoriteDishIds.length;

  const navItems: NavItem[] = [
    { id: 'home', label: 'Asosiy', icon: Home },
    { id: 'search', label: 'Qidiruv', icon: Search },
    { id: 'offers', label: 'Aksiyalar va chegirmalar', icon: Tag },
    { id: 'favorites', label: 'Sevimlilar', icon: Heart, badge: favCount > 0 ? favCount : undefined },
    { id: 'orders', label: 'Buyurtmalar', icon: ReceiptText },
    { id: 'tracking', label: 'Jonli kuzatuv', icon: Compass, badge: activeOrder ? 'Jonli' : undefined },
    { id: 'profile', label: 'Profil', icon: User },
  ];

  return (
    <aside className="hidden lg:flex lg:w-64 xl:w-72 shrink-0 flex-col justify-between bg-[#111418] border-r border-white/[0.06] h-screen sticky top-0 p-5">
      <div>
        <div className="px-2 pb-6 border-b border-white/[0.06]">
          <BrandLogo size="md" onClick={() => navigate('home')} />
          <p className="text-[11px] text-[#A0A5AD] mt-2">
            Sara taomlar — tez va issiq yetkazib berish.
          </p>
        </div>

        <nav className="mt-6 space-y-1.5" aria-label="Asosiy navigatsiya">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              route === item.id ||
              (item.id === 'home' && (route === 'restaurant' || route === 'food'));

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
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#FF650D] text-white shadow-lg shadow-[#FF650D]/20'
                    : 'text-[#A0A5AD] hover:text-white hover:bg-[#171B20]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon size={19} />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : item.badge === 'Jonli'
                          ? 'bg-[#75B943]/20 text-[#75B943]'
                          : 'bg-[#171B20] text-[#A0A5AD]'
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
            className="w-full text-left rounded-2xl bg-[#171B20] border border-[#75B943]/30 p-3.5 hover:border-[#75B943]/60 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#75B943]">
                <span className="h-2 w-2 rounded-full bg-[#75B943] animate-pulse" />
                Buyurtma yo‘lda
              </span>
              <span className="text-[#A0A5AD]">{activeOrder.estimatedDelivery}</span>
            </div>
            <p className="text-xs font-medium text-white mt-1 truncate">
              {activeOrder.restaurantName}
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#FF8A24] mt-1">
              <MapPin size={11} />
              Kuryerni jonli kuzatish →
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => navigate('cart')}
          className="w-full flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#FF650D] to-[#FF8A24] p-3.5 text-white shadow-lg shadow-[#FF650D]/20 hover:brightness-105 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-white/20 flex items-center justify-center">
              <ShoppingBag size={18} />
            </div>
            <div className="text-left">
              <p className="text-xs font-medium text-white/85">Savatchangiz</p>
              <p className="text-sm font-bold">{cartCount} ta mahsulot</p>
            </div>
          </div>
          <span className="font-display font-bold text-sm">
            {formatCurrency(pricing.total)}
          </span>
        </button>
      </div>
    </aside>
  );
};
