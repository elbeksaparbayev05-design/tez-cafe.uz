import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  quantity: number;
  onDecrement: () => void;
  onIncrement: () => void;
  size?: 'sm' | 'md';
}

export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  quantity,
  onDecrement,
  onIncrement,
  size = 'sm',
}) => {
  const btnCls =
    size === 'sm'
      ? 'h-7 w-7 text-xs rounded-full'
      : 'h-9 w-9 text-sm rounded-full';

  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-[#F3F4F6] p-1 border border-[#E5E7EB]">
      <button
        type="button"
        onClick={onDecrement}
        aria-label="Miqdorni kamaytirish"
        className={`${btnCls} flex items-center justify-center bg-white text-[#111318] hover:bg-[#E5E7EB] shadow-xs transition-colors cursor-pointer`}
      >
        <Minus size={size === 'sm' ? 13 : 15} />
      </button>
      <span className="min-w-[1.25rem] text-center text-sm font-bold text-[#111318]">
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        aria-label="Miqdorni oshirish"
        className={`${btnCls} flex items-center justify-center bg-[#FFC107] text-[#111318] hover:bg-[#FFB300] shadow-xs transition-colors cursor-pointer`}
      >
        <Plus size={size === 'sm' ? 13 : 15} />
      </button>
    </div>
  );
};
