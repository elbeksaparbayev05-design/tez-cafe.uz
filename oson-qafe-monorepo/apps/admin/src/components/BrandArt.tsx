import React from 'react';
import { OrderItem } from '../data/mockData';

/**
 * Oson Qafe logotipi — "Yummy." uslubidagi sariq dumaloq belgi va zamonaviy matn.
 */
export const OsonQafeLogo: React.FC = () => (
  <div className="flex items-center gap-2.5 select-none">
    <div className="w-9 h-9 rounded-full bg-[#FBBF06] flex items-center justify-center shadow-xs shrink-0">
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M5 3V9C5 10.657 6.343 12 8 12V21M8 3V12M11 3V9C11 10.657 9.657 12 8 12"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M17 3V21M17 3C19.209 3 20.5 5.2 20.5 8C20.5 10.2 19.2 12 17 12"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
    <div className="flex items-baseline leading-none">
      <span className="text-[20px] font-extrabold tracking-tight text-[#111111]">
        Oson Qafe
      </span>
      <span className="text-[22px] font-extrabold text-[#FBBF06]">.</span>
    </div>
  </div>
);

/**
 * Taomlar uchun yumaloq miniatyura rasmlari.
 */
export const DishThumbnail: React.FC<{ type: OrderItem['dishType']; size?: number }> = ({
  type,
  size = 40,
}) => {
  const palette: Record<OrderItem['dishType'], { plate: string; accent1: string; accent2: string; accent3: string }> = {
    'chicken-salad': { plate: '#F7F7F8', accent1: '#69A84F', accent2: '#FBBF06', accent3: '#E94F37' },
    'caesar-noodles': { plate: '#F7F7F8', accent1: '#FBBF06', accent2: '#D95C3C', accent3: '#74A857' },
    'stir-noodles': { plate: '#F7F7F8', accent1: '#F5C428', accent2: '#73A942', accent3: '#C95B3C' },
    'beef-bowl': { plate: '#F7F7F8', accent1: '#8D4925', accent2: '#5B9A42', accent3: '#FBBF06' },
    'salmon-poke': { plate: '#F7F7F8', accent1: '#EB6E52', accent2: '#76B041', accent3: '#FBBF06' },
    'margherita': { plate: '#F7F7F8', accent1: '#D94E34', accent2: '#F5E4C3', accent3: '#5A9E4B' },
  };

  const c = palette[type];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      className="rounded-full shrink-0 border border-[#EAEAEF]"
      fill="none"
    >
      <circle cx="22" cy="22" r="21" fill={c.plate} />
      <circle cx="22" cy="22" r="16" fill="#FFFFFF" stroke="#E8E8ED" strokeWidth="1" />
      <circle cx="17" cy="18" r="5" fill={c.accent1} opacity="0.9" />
      <circle cx="26" cy="17" r="4.5" fill={c.accent2} opacity="0.9" />
      <circle cx="22" cy="25" r="5.5" fill={c.accent1} opacity="0.85" />
      <circle cx="15" cy="25" r="3.5" fill={c.accent3} opacity="0.9" />
      <circle cx="28" cy="25" r="4" fill={c.accent2} opacity="0.85" />
      <path d="M15 20C19 17 25 23 29 19" stroke="#F7E3A1" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M16 24C20 27 24 21 28 24" stroke="#FFFDF6" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="21" cy="15" r="1.4" fill={c.accent3} />
      <circle cx="24" cy="28" r="1.4" fill={c.accent1} />
    </svg>
  );
};

/**
 * Mr JD profili uchun avatar.
 */
export const UserAvatar: React.FC = () => (
  <svg width="36" height="36" viewBox="0 0 36 36" className="rounded-full shrink-0 border border-[#EAEAEF]">
    <rect width="36" height="36" rx="18" fill="#FBBF06" />
    <circle cx="18" cy="14.5" r="6" fill="#F2BEA0" />
    <path d="M12 13C12 9 24 9 24 14C22 11.5 14 11.5 12 13Z" fill="#111111" />
    <path d="M8 33C9.5 25.5 13.5 23 18 23C22.5 23 26.5 25.5 28 33" fill="#1E293B" />
    <circle cx="16" cy="14.5" r="0.8" fill="#111111" />
    <circle cx="20" cy="14.5" r="0.8" fill="#111111" />
    <path d="M16.5 17C17.5 17.8 18.5 17.8 19.5 17" stroke="#A65E46" strokeWidth="1" strokeLinecap="round" />
  </svg>
);
