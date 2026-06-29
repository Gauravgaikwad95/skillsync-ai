import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info';
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  isOpen, title, message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  isLoading = false,
  onConfirm, onCancel
}: ConfirmModalProps) {
  const colors = {
    danger: { btn: 'bg-red-500 hover:bg-red-400 shadow-red-500/25', icon: 'text-red-400', bg: 'bg-red-500/10' },
    warning: { btn: 'bg-yellow-500 hover:bg-yellow-400 shadow-yellow-500/25', icon: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    info: { btn: 'bg-primary-500 hover:bg-primary-400 shadow-primary-500/25', icon: 'text-primary-400', bg: 'bg-primary-500/10' },
  };
  const c = colors[variant];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25 }}
            className="relative glass rounded-2xl p-6 w-full max-w-md border border-white/10"
          >
            <button onClick={onCancel} className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/5">
              <X className="w-4 h-4" />
            </button>

            <div className={`w-12 h-12 rounded-xl ${c.bg} flex items-center justify-center mb-4`}>
              <AlertTriangle className={`w-6 h-6 ${c.icon}`} />
            </div>

            <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">{message}</p>

            <div className="flex gap-3">
              <button onClick={onCancel} className="flex-1 btn-secondary py-2.5 text-sm">
                {cancelLabel}
              </button>
              <button
                onClick={onConfirm}
                disabled={isLoading}
                className={`flex-1 text-white font-semibold py-2.5 px-4 rounded-xl transition-all duration-200
                  shadow-lg text-sm ${c.btn} disabled:opacity-50`}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing...
                  </span>
                ) : confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
