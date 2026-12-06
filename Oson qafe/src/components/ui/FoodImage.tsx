import React, { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

interface FoodImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const FoodImage: React.FC<FoodImageProps> = ({ src, alt, className = '' }) => {
  const [errored, setErrored] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (errored || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F3F4F6] dark:bg-[#171B20] text-[#6B7280] dark:text-[#A0A5AD] ${className}`}
        aria-label={alt}
      >
        <UtensilsCrossed size={24} className="text-[#F59E0B] mb-1" />
        <span className="text-[10px] font-medium px-2 text-center line-clamp-1">{alt}</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F3F4F6] dark:bg-[#171B20] ${className}`}>
      {!loaded && <div className="absolute inset-0 animate-pulse bg-[#EAECEF] dark:bg-[#1E232A]" />}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        className={`h-full w-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
