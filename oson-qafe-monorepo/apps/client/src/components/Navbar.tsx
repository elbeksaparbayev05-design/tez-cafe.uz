import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Menu,
  Search,
  User,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type { UserSession } from '../types';

interface NavbarProps {
  user: UserSession | null;
  onNavigateSection: (anchorId: string) => void;
  onOpenSearch: () => void;
  onOpenAuth: () => void;
}

const NAV_LINKS = [
  { label: 'Bosh sahifa', href: '#home' },
  { label: 'Menyu', href: '#menu' },
  { label: 'Kategoriyalar', href: '#categories' },
  { label: 'Biz haqimizda', href: '#why-us' },
  { label: 'Aloqa', href: '#contact' },
];

export function Navbar({
  user,
  onNavigateSection,
  onOpenSearch,
  onOpenAuth,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSectionLink = (href: string) => {
    setMobileOpen(false);
    const id = href.replace('#', '');
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAFAF7]/90 backdrop-blur-md border-b border-[#F0F0EB]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-3">
        {/* Left: Oson Qafe Brand Logo */}
        <button
          type="button"
          onClick={() => onNavigateSection('home')}
          className="flex items-center gap-2.5 shrink-0 group focus:outline-none cursor-pointer"
        >
          <span className="w-9 h-9 rounded-full bg-[#FFB800] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <UtensilsCrossed className="w-4 h-4 text-[#171717]" strokeWidth={2.4} />
          </span>
          <span className="text-[20px] sm:text-[22px] font-extrabold tracking-tight text-[#171717]">
            Oson Qafe<span className="text-[#FFB800]">.</span>
          </span>
        </button>

        {/* Center: Navigation Links */}
        <nav
          className="hidden lg:flex items-center gap-6 xl:gap-8"
          aria-label="Asosiy navigatsiya"
        >
          {NAV_LINKS.map((link) => (
            <button
              key={link.label}
              type="button"
              onClick={() => handleSectionLink(link.href)}
              className="text-[14px] font-medium text-[#171717]/80 hover:text-[#171717] transition-colors relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-[#FFB800] hover:after:w-full after:transition-all after:duration-200 cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Right: Search + Account + Mobile Menu */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Taom qidirish"
            className="w-9 h-9 rounded-full bg-white border border-[#F0F0EB] flex items-center justify-center text-[#171717] hover:border-[#FFB800] hover:bg-[#FFB800]/10 transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          {user ? (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 h-9 px-3 sm:px-4 rounded-full bg-[#111111] hover:bg-[#2a2a2a] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              <span>{user.name.split(' ')[0]}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center justify-center h-9 px-4 sm:px-5 rounded-full bg-[#111111] hover:bg-[#2a2a2a] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Kirish
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Mobil menyuni ochish"
            className="lg:hidden w-9 h-9 rounded-full bg-white border border-[#F0F0EB] flex items-center justify-center text-[#171717] cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden overflow-hidden bg-white border-b border-[#F0F0EB]"
          >
            <div className="px-4 py-4 flex flex-col gap-1.5">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => handleSectionLink(link.href)}
                  className="text-left px-3 py-2.5 rounded-xl text-sm font-semibold text-[#171717] hover:bg-[#FAFAF7] transition-colors cursor-pointer"
                >
                  {link.label}
                </button>
              ))}
              <div className="pt-2 mt-1 border-t border-[#F0F0EB]">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth();
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FFB800]/20 text-xs font-bold text-[#171717] cursor-pointer"
                >
                  {user ? `${user.name.split(' ')[0]} — Hisob` : 'Kirish'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
