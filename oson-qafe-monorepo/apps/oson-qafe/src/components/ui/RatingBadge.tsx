import React from 'react';
import { Star } from 'lucide-react';

interface RatingBadgeProps {
  rating: number;
  reviewCount?: number;
  compact?: boolean;
}

export const RatingBadge: React.FC<RatingBadgeProps> = ({ rating, reviewCount, compact = false }) => {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#111318] dark:text-white">
      <Star size={13} className="fill-[#FFC107] text-[#FFC107]" />
      <span>{rating.toFixed(1)}</span>
      {!compact && reviewCount !== undefined && (
        <span className="text-[#6B7280] dark:text-[#A0A5AD] font-normal">
          ({reviewCount >= 1000 ? `${(reviewCount / 1000).toFixed(1)}k` : reviewCount})
        </span>
      )}
    </span>
  );
};
