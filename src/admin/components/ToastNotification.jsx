import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';

const ToastNotification = () => {
  const { notification, showNotification } = usePortfolio();

  if (!notification) return null;

  const isSuccess = notification.type === 'success';
  const isError = notification.type === 'error';

  return (
    <div className="fixed bottom-6 right-6 z-[999999] pointer-events-none">
      <AnimatePresence>
        <motion.div
          key={notification.id}
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className={`pointer-events-auto flex items-center gap-3 px-5 py-3.5 rounded-2xl border shadow-2xl backdrop-blur-xl ${
            isSuccess
              ? 'bg-[#111111]/95 border-[#A020F0]/40 text-white'
              : isError
              ? 'bg-[#1c0f10]/95 border-red-500/40 text-white'
              : 'bg-[#111111]/95 border-white/20 text-white'
          }`}
        >
          {isSuccess && <CheckCircle2 size={18} className="text-[#A020F0] shrink-0" />}
          {isError && <AlertCircle size={18} className="text-red-400 shrink-0" />}
          {!isSuccess && !isError && <Info size={18} className="text-blue-400 shrink-0" />}

          <span className="text-xs sm:text-sm font-medium tracking-wide">
            {notification.message}
          </span>

          <button
            onClick={() => showNotification(null)}
            className="ml-2 text-white/40 hover:text-white transition-colors"
          >
            <X size={14} />
          </button>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default ToastNotification;
