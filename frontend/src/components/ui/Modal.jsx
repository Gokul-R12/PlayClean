import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { IconButton } from './IconButton';
import { twMerge } from 'tailwind-merge';
import { clsx } from 'clsx';

export function Modal({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  className,
  hideCloseButton = false
}) {
  
  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-pc-brown/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className={twMerge(clsx('bg-pc-off-white rounded-xl shadow-xl w-full max-w-md pointer-events-auto overflow-hidden border border-pc-cream', className))}
            >
              {title && (
                <div className="flex items-center justify-between px-6 py-4 border-b border-pc-cream bg-white">
                  <h3 className="text-h3 m-0">{title}</h3>
                  {!hideCloseButton && (
                    <IconButton 
                      icon={X} 
                      onClick={onClose} 
                      size="sm" 
                      variant="ghost" 
                      aria-label="Close modal" 
                    />
                  )}
                </div>
              )}
              <div className="p-6">
                {children}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
