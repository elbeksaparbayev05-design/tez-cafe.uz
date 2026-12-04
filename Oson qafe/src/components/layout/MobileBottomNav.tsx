import React from 'react';
import { Heart, Home, ReceiptText, Search, ShoppingBag, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { PageRoute } from '../../types';
import { formatCurrency } from '../../utils/format';

export const MobileBottomNav: React.FC = () => {
  const { route, navigate, cartCount, pricing } = useApp();

  const tabs: { id: PageRoute; label: string; icon: React.FC<{ size?: number }> }[] = [
    { id: 'home', label: 'Asosiy', icon: Home },
    { id: 'search', label: 'Qidiruv', icon: Search },
    { id: 'orders', label: 'Buyurtma', icon: ReceiptText },
    { id: 'favorites', label: 'Sevimli', icon: Heart },
    { id: 'profile', label: 'Profil', icon: User },
  ];

  const showFloatingCart =
    cartCount > 0 && !['cart', 'checkout', 'order-confirmed', 'food'].includes(route);

  return (
    <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 pointer-events-none">
      {showFloatingCart && (
        <div className="px-4 pb-2.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => navigate('cart')}
            className="w-full flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#FF650D] to-[#FF8A24] px-4 py-3 text-white shadow-xl shadow-[#FF650D]/30 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-sm font-bold">
              <ShoppingBag size={17} />
              Savatchani ko‘rish
            </span>
            <span className="text-xs font-semibold bg-black/20 rounded-full px-3 py-1">
              {cartCount} ta • {formatCurrency(pricing.total)}
            </span>
          </button>
        </div>
      )}

      <nav
        aria-label="Mobil pastki navigatsiya"
        className="pointer-events-auto bg-[#111418]/95 backdrop-blur-xl border-t border-white/[0.08] px-2 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active =
              route === tab.id ||
              (tab.id === 'home' && (route === 'restaurant' || route === 'offers')) ||
              (tab.id === 'orders' && route === 'tracking');

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active ? 'text-[#FF650D]' : 'text-[#A0A5AD] hover:text-white'
                }`}
              >
                <Icon size={20} />
                <span className="text-[11px] font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
