import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useToast } from '../../hooks/useToast';
import './ToastContainer.css';

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="nova-toast-stack" aria-live="polite" aria-atomic="true">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={prefersReducedMotion ? false : { opacity: 0, x: 72 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 72 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className={`nova-toast nova-toast-${toast.type}`}
            role="status"
          >
            <span className="nova-toast-message">{toast.message}</span>
            <button
              type="button"
              className="nova-toast-close"
              aria-label="Close notification"
              onClick={() => removeToast(toast.id)}
            >
              &times;
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
