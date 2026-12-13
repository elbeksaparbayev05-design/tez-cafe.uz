import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, CheckCircle2, Clock, LogOut, Mail, Menu, Search } from 'lucide-react';
import type { MessageThread, OrderItem } from '../data/mockData';
import type { AuthUser } from '../services/api';
import { UserAvatar } from './BrandArt';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenMobileMenu: () => void;
  backendConnected: boolean;
  adminUser: AuthUser;
  orders: OrderItem[];
  messages: MessageThread[];
  onOpenOrderTab: () => void;
  onOpenMessageTab: () => void;
  onOpenProfileTab: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
  backendConnected,
  adminUser,
  orders,
  messages,
  onOpenOrderTab,
  onOpenMessageTab,
  onOpenProfileTab,
  onLogout,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const notifications = useMemo(() => {
    const pendingOrderNotifs = orders
      .filter((o) => o.status === 'Kutilmoqda')
      .slice(0, 4)
      .map((o) => ({
        id: `ord-${o.id}`,
        title: `Buyurtma ${o.id}`,
        desc: `${o.dish} • ${o.customer} ($${o.price.toFixed(2)})`,
        time: o.date,
        type: 'order' as const,
      }));

    const unreadMessageNotifs = messages
      .filter((m) => m.unread)
      .slice(0, 4)
      .map((m) => ({
        id: `msg-${m.id}`,
        title: m.subject,
        desc: `${m.sender}: ${m.preview}`,
        time: m.time,
        type: 'message' as const,
      }));

    return [...unreadMessageNotifs, ...pendingOrderNotifs];
  }, [orders, messages]);

  const unreadCount = notifications.filter((n) => !dismissedIds.includes(n.id)).length;

  return (
    <header className="h-[72px] bg-white border-b border-[#EAEAEF] px-5 lg:px-8 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-full border border-[#EAEAEF] text-[#55555D] hover:bg-[#F7F7F8]"
          aria-label="Menyuni ochish"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative w-full max-w-[280px]">
          <Search className="w-4 h-4 text-[#8E8E96] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Istalgan narsani qidiring"
            className="w-full pl-10 pr-4 py-2 text-[13px] bg-[#F7F7F8] dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/10 rounded-full text-[#111111] dark:text-white placeholder:text-[#9898A0] dark:placeholder:text-[#6B7280] focus:outline-none focus:border-[#FBBF06] focus:bg-white dark:focus:bg-[#111418] transition-colors"
          />
        </div>
      </div>

      <div className="flex items-center gap-3.5">
        <span
          className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold border ${
            backendConnected
              ? 'bg-[#E9F8F0] dark:bg-[#75B943]/15 border-[#CDEFD9] dark:border-[#75B943]/30 text-[#1F965D] dark:text-[#75B943]'
              : 'bg-[#FEF2F2] dark:bg-red-500/15 border-[#FECACA] dark:border-red-500/30 text-[#B91C1C] dark:text-red-300'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              backendConnected ? 'bg-[#1F965D] dark:bg-[#75B943] animate-pulse' : 'bg-[#DC2626] dark:bg-red-400'
            }`}
          />
          {backendConnected ? 'Server ulangan' : 'Aloqa uzilgan'}
        </span>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative w-10 h-10 rounded-full border border-[#EAEAEF] bg-white hover:bg-[#F7F7F8] flex items-center justify-center text-[#111111] transition-colors cursor-pointer"
            aria-label="Bildirishnomalar"
          >
            <Bell className="w-[17px] h-[17px]" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-[#FBBF06] ring-2 ring-white dark:ring-[#171B20]" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#EAEAEF] shadow-lg p-3.5 z-40">
              <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#F1F1F4]">
                <span className="text-[13px] font-bold text-[#111111]">
                  Bildirishnomalar ({unreadCount})
                </span>
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setDismissedIds(notifications.map((n) => n.id))}
                    className="text-[11.5px] font-semibold text-[#C98E00] hover:underline cursor-pointer"
                  >
                    Barchasini o'qish
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p className="text-center text-[12px] text-[#75757D] py-6">
                  Hozircha yangi bildirishnomalar yo‘q.
                </p>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {notifications.map((item) => {
                    const isUnread = !dismissedIds.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          setDismissedIds((prev) => [...prev, item.id]);
                          setNotifOpen(false);
                          if (item.type === 'message') onOpenMessageTab();
                          else onOpenOrderTab();
                        }}
                        className={`p-2.5 rounded-xl flex items-start gap-2.5 cursor-pointer transition-colors ${
                          isUnread ? 'bg-[#FFF9E6] dark:bg-[#FBBF06]/12' : 'hover:bg-[#F7F7F8] dark:hover:bg-white/[0.04]'
                        }`}
                      >
                        {item.type === 'message' ? (
                          <Mail className="w-4 h-4 text-[#C98E00] mt-0.5 shrink-0" />
                        ) : isUnread ? (
                          <Clock className="w-4 h-4 text-[#D99B00] mt-0.5 shrink-0" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-[#2A9D68] mt-0.5 shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-[12.5px] font-semibold text-[#111111] leading-tight truncate">
                            {item.title}
                          </p>
                          <p className="text-[11.5px] text-[#75757D] truncate">{item.desc}</p>
                        </div>
                        <span className="text-[10.5px] text-[#9E9EA7] shrink-0">{item.time}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full border border-[#EAEAEF] bg-[#FAFAFB]">
          <button
            type="button"
            onClick={onOpenProfileTab}
            title="Admin profilini ochish"
            className="flex items-center gap-2.5 text-left cursor-pointer hover:opacity-85 transition-opacity"
          >
            <UserAvatar />
            <div className="hidden sm:block leading-tight pr-1">
              <p className="text-[13px] font-bold text-[#111111]">{adminUser.name}</p>
              <p className="text-[11px] text-[#75757D]">{adminUser.email}</p>
            </div>
          </button>
          <button
            type="button"
            onClick={onLogout}
            title="Chiqish"
            aria-label="Hisobdan chiqish"
            className="w-8 h-8 rounded-full bg-white dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/10 hover:bg-[#111111] dark:hover:bg-[#FBBF06] hover:text-white dark:hover:text-[#111111] text-[#55555D] dark:text-[#A0A5AD] flex items-center justify-center transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
