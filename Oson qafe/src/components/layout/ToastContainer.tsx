import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.variant === 'warning'
              ? AlertTriangle
              : toast.variant === 'info'
                ? Info
                : CheckCircle2;

          const accent =
            toast.variant === 'warning'
              ? 'text-[#D97706]'
              : toast.variant === 'info'
                ? 'text-sky-600'
                : 'text-[#16A34A]';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 40, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.96 }}
              className="pointer-events-auto flex items-start gap-3 rounded-2xl bg-white border border-[#EAECEF] p-3.5 shadow-xl"
            >
              <Icon size={19} className={`${accent} shrink-0 mt-0.5`} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#111318]">{toast.title}</p>
                {toast.description && (
                  <p className="text-[11px] text-[#6B7280] mt-0.5">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-[#9CA3AF] hover:text-[#111318] cursor-pointer"
                aria-label="Bildirishnomani yopish"
              >
                <X size={15} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
