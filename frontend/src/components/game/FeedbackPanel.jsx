import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { clsx } from 'clsx';

export function FeedbackPanel({ 
  isOpen, 
  isCorrect, 
  message, 
  onContinue, 
  onRetry 
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className={clsx(
            'fixed bottom-0 left-0 right-0 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-t-2',
            isCorrect ? 'bg-green-100 border-green-200' : 'bg-red-100 border-red-200'
          )}
        >
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className={clsx('w-12 h-12 rounded-full flex items-center justify-center bg-white shadow-sm', isCorrect ? 'text-green-500' : 'text-red-500')}>
              {isCorrect ? <CheckCircle className="w-8 h-8" /> : <XCircle className="w-8 h-8" />}
            </div>
            <div>
              <h3 className={clsx('text-h3 m-0', isCorrect ? 'text-green-800' : 'text-red-800')}>
                {isCorrect ? 'Great Job!' : 'Not quite right'}
              </h3>
              {message && <p className={clsx('text-body m-0', isCorrect ? 'text-green-700' : 'text-red-700')}>{message}</p>}
            </div>
          </div>
          
          <div className="w-full sm:w-auto">
            {isCorrect ? (
              <Button variant="success" size="lg" fullWidth onClick={onContinue}>
                Continue
              </Button>
            ) : (
              <Button variant="danger" size="lg" fullWidth onClick={onRetry || onContinue}>
                {onRetry ? 'Try Again' : 'Got it'}
              </Button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
