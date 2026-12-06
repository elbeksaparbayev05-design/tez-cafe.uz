import React from 'react';
import { Utensils } from 'lucide-react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', showText = true, onClick }) => {
  const boxSizes = {
    sm: 'h-8 w-8 rounded-full',
    md: 'h-9 w-9 rounded-full',
    lg: 'h-11 w-11 rounded-full',
  };

  const iconSizes = {
    sm: 15,
    md: 17,
    lg: 20,
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 text-left focus:outline-none group cursor-pointer"
    >
      <span
        className={`${boxSizes[size]} flex items-center justify-center bg-[#FFC107] text-[#111318] shadow-sm shadow-[#FFC107]/40 transition-transform duration-200 group-hover:scale-105`}
      >
        <Utensils size={iconSizes[size]} strokeWidth={2.4} />
      </span>
      {showText && (
        <span
          className={`${textSizes[size]} font-display font-extrabold tracking-tight text-[#111318] dark:text-white`}
        >
          Oson Qafe<span className="text-[#FFC107]">.</span>
        </span>
      )}
    </button>
  );
};
