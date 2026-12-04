import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center rounded-3xl bg-[#171B20] border border-white/[0.06] px-6 py-14">
      <div className="h-16 w-16 rounded-2xl bg-[#FF650D]/15 text-[#FF650D] flex items-center justify-center mb-4">
        <Icon size={28} />
      </div>
      <h3 className="text-lg font-display font-bold text-white">{title}</h3>
      <p className="text-sm text-[#A0A5AD] max-w-sm mt-1.5">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 px-6 py-3 rounded-2xl bg-[#FF650D] hover:bg-[#FF8A24] text-sm font-semibold text-white shadow-lg shadow-[#FF650D]/20 transition-all cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
