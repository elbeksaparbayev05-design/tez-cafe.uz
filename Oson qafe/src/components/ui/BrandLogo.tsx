import React from 'react';
import { Utensils } from 'lucide-react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', showText = true, onClick }) => {
  const boxSizes = {
    sm: 'h-8 w-8 rounded-lg',
    md: 'h-10 w-10 rounded-xl',
    lg: 'h-12 w-12 rounded-2xl',
  };

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24,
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
      className="inline-flex items-center gap-2.5 text-left focus:outline-none group"
    >
      <span
        className={`${boxSizes[size]} flex items-center justify-center bg-gradient-to-br from-[#FF8A24] to-[#FF650D] text-white shadow-lg shadow-[#FF650D]/25 transition-transform duration-200 group-hover:scale-105`}
      >
        <Utensils size={iconSizes[size]} strokeWidth={2.4} />
      </span>
      {showText && (
        <span className={`${textSizes[size]} font-display font-bold tracking-tight text-white`}>
          Flavoro
        </span>
      )}
    </button>
  );
};
