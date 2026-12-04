import React from 'react';
import { Star } from 'lucide-react';

interface RatingBadgeProps {
  rating: number;
  reviewCount?: number;
  compact?: boolean;
}

export const RatingBadge: React.FC<RatingBadgeProps> = ({ rating, reviewCount, compact = false }) => {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-white">
      <Star size={13} className="fill-[#FF8A24] text-[#FF8A24]" />
      <span>{rating.toFixed(1)}</span>
      {!compact && reviewCount !== undefined && (
        <span className="text-[#A0A5AD]">
          ({reviewCount >= 1000 ? `${(reviewCount / 1000).toFixed(1)}k` : reviewCount} sharh)
        </span>
      )}
    </span>
  );
};
