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
    <div className="flex flex-col items-center justify-center text-center rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] shadow-xs px-6 py-14">
      <div className="h-16 w-16 rounded-2xl bg-[#FFF8DB] dark:bg-[#FFC107]/15 text-[#F59E0B] dark:text-[#FFC107] flex items-center justify-center mb-4">
        <Icon size={28} />
      </div>
      <h3 className="text-lg font-display font-bold text-[#111318] dark:text-white">{title}</h3>
      <p className="text-sm text-[#6B7280] dark:text-[#A0A5AD] max-w-sm mt-1.5">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 px-6 py-3 rounded-full bg-[#FFC107] hover:bg-[#FFB300] text-sm font-bold text-[#111318] shadow-md shadow-[#FFC107]/25 transition-all cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
