import { motion, AnimatePresence } from 'framer-motion';
import { HiXMark, HiCheckCircle, HiExclamationTriangle, HiInformationCircle, HiXCircle } from 'react-icons/hi2';
import { useUIStore } from '@/store/uiStore';
import './Toast.css';

const ICONS = {
  success: <HiCheckCircle />,
  error: <HiXCircle />,
  warning: <HiExclamationTriangle />,
  info: <HiInformationCircle />,
};

function ToastItem({ toast }) {
  const removeToast = useUIStore((s) => s.removeToast);

  return (
    <motion.div
      className={`wv-toast wv-toast--${toast.type || 'info'}`}
      initial={{ opacity: 0, x: 80, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 80, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      layout
    >
      <span className="wv-toast__icon">{ICONS[toast.type || 'info']}</span>
      <div className="wv-toast__content">
        {toast.title && <p className="wv-toast__title">{toast.title}</p>}
        <p className="wv-toast__message">{toast.message}</p>
      </div>
      <button className="wv-toast__close" onClick={() => removeToast(toast.id)}>
        <HiXMark />
      </button>
    </motion.div>
  );
}

export default function ToastContainer() {
  const toasts = useUIStore((s) => s.toasts);

  return (
    <div className="wv-toast-container">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} />
        ))}
      </AnimatePresence>
    </div>
  );
}
