import { useToast } from '../../hooks/useToast';
import './ToastContainer.css';

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div className="nova-toast-stack" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <div
          key={toast.id}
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
        </div>
      ))}
    </div>
  );
}
