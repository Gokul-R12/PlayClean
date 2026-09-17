import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { clsx } from 'clsx';

export function Toast({ 
  isVisible, 
  onClose, 
  message, 
  type = 'info', 
  duration = 3000 
}) {

  React.useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  const types = {
    success: {
      icon: CheckCircle,
      colors: 'bg-green-50 border-green-200 text-green-800',
      iconColor: 'text-green-500'
    },
    error: {
      icon: AlertCircle,
      colors: 'bg-red-50 border-red-200 text-red-800',
      iconColor: 'text-red-500'
    },
    info: {
      icon: Info,
      colors: 'bg-pc-cream border-pc-orange-light text-pc-brown',
      iconColor: 'text-pc-orange'
    }
  };

  const Icon = types[type].icon;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          className={clsx(
            'fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg max-w-sm w-full',
            types[type].colors
          )}
        >
          <Icon className={clsx('w-5 h-5 shrink-0', types[type].iconColor)} />
          <p className="text-sm font-medium flex-1">{message}</p>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-black/5 rounded-md transition-colors"
          >
            <X className="w-4 h-4 opacity-60" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
