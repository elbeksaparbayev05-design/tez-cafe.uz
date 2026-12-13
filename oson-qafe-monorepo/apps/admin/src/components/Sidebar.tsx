import React from 'react';
import {
  LayoutGrid,
  PieChart,
  Compass,
  Users,
  TrendingUp,
  Mail,
  FileText,
  User,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { NavTab } from '../data/mockData';
import { OsonQafeLogo } from './BrandArt';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  unreadCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const MENU_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'Dashboard', label: 'Boshqaruv', icon: LayoutGrid },
  { id: 'Menu', label: 'Taomlar', icon: UtensilsCrossed },
  { id: 'Order', label: 'Buyurtmalar', icon: Compass },
  { id: 'Customer', label: 'Mijozlar', icon: Users },
  { id: 'Analytics', label: 'Tahlil', icon: PieChart },
  { id: 'Sales', label: 'Sotuvlar', icon: TrendingUp },
  { id: 'Message', label: 'Xabarlar', icon: Mail },
];

const ACCOUNT_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'Profile', label: 'Profil', icon: User },
  { id: 'Report', label: 'Hisobot', icon: FileText },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  unreadCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const renderNavItem = (item: (typeof MENU_ITEMS)[number]) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          onSelectTab(item.id);
          onCloseMobile();
        }}
        className={`w-full flex items-center justify-between px-4 py-2.5 rounded-full text-[13.5px] font-medium transition-all cursor-pointer ${
          isActive
            ? 'bg-[#111111] dark:bg-[#FBBF06] text-white dark:text-[#111111] font-semibold shadow-xs'
            : 'text-[#686870] hover:bg-[#F7F7F8] hover:text-[#111111]'
        }`}
      >
        <span className="flex items-center gap-3">
          <Icon className={`w-[17px] h-[17px] ${isActive ? 'text-[#FBBF06] dark:text-[#111111]' : 'text-[#8E8E96]'}`} />
          <span>{item.label}</span>
        </span>
        {item.id === 'Message' && unreadCount > 0 && (
          <span className="min-w-[22px] h-[19px] px-1.5 rounded-full bg-[#FBBF06] text-[#111111] text-[11px] font-bold flex items-center justify-center leading-none">
            {unreadCount}
          </span>
        )}
      </button>
    );
  };

  const sidebarContent = (
    <aside className="w-[242px] h-full bg-white border-r border-[#EAEAEF] flex flex-col px-5 py-6 select-none">
      <div>
        <div className="relative flex items-center justify-between mb-7 px-1">
          <OsonQafeLogo />
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-full text-[#686870] hover:bg-[#F7F7F8]"
            aria-label="Menyuni yopish"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mb-6">
          <p className="px-4 mb-2 text-[10.5px] font-semibold tracking-wider text-[#9E9EA7] uppercase">
            MENYU
          </p>
          <nav className="space-y-1">{MENU_ITEMS.map(renderNavItem)}</nav>
        </div>

        <div>
          <p className="px-4 mb-2 text-[10.5px] font-semibold tracking-wider text-[#9E9EA7] uppercase">
            HISOB
          </p>
          <nav className="space-y-1">{ACCOUNT_ITEMS.map(renderNavItem)}</nav>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block shrink-0">{sidebarContent}</div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
