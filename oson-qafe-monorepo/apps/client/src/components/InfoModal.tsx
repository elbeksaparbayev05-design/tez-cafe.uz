import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

interface InfoModalProps {
  info: { title: string; content: string } | null;
  onClose: () => void;
}

export function InfoModal({ info, onClose }: InfoModalProps) {
  return (
    <AnimatePresence>
      {info && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#171717]/40 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            className="relative z-10 w-full max-w-[440px] bg-white rounded-[22px] p-6 shadow-2xl border border-[#F0F0EB]"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#F0F0EB]">
              <h3 className="text-lg font-extrabold text-[#171717]">
                {info.title}
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Oynani yopish"
                className="w-8 h-8 rounded-full bg-[#FAFAF7] flex items-center justify-center text-[#171717] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#858585]">
              {info.content}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 w-full h-10 rounded-full bg-[#FFB800] hover:bg-[#FFC928] text-[#171717] text-xs font-bold cursor-pointer"
            >
              Tushunarli
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
