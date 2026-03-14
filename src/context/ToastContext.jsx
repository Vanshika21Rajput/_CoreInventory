/**
 * @module ToastContext
 * @description Global toast notification system for success, error, warning, and info messages.
 */
import { createContext, useContext, useState, useCallback } from 'react';
import { FiCheckCircle, FiAlertCircle, FiAlertTriangle, FiInfo, FiX } from 'react-icons/fi';

const ToastContext = createContext(null);

/**
 * ToastProvider wraps the app and provides a toast notification system.
 * @param {{ children: React.ReactNode }} props
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  /**
   * Adds a toast notification.
   * @param {string} message - The message to display
   * @param {'success'|'error'|'warning'|'info'} type - Toast type
   * @param {number} duration - Auto-dismiss time in ms (default: 4000)
   */
  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  /** Removes a specific toast by ID. */
  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const iconMap = {
    success: <FiCheckCircle style={{ color: 'var(--color-success)', fontSize: '1.2rem' }} />,
    error: <FiAlertCircle style={{ color: 'var(--color-danger)', fontSize: '1.2rem' }} />,
    warning: <FiAlertTriangle style={{ color: 'var(--color-warning)', fontSize: '1.2rem' }} />,
    info: <FiInfo style={{ color: 'var(--color-info)', fontSize: '1.2rem' }} />,
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      {/* Toast container rendered at top-right of viewport */}
      <div className="toast-container" role="status" aria-live="polite">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast ${toast.type}`} role="alert">
            {iconMap[toast.type]}
            <span style={{ flex: 1, fontSize: 'var(--font-sm)' }}>{toast.message}</span>
            <button
              className="btn-icon btn-ghost"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              style={{ minWidth: '28px', width: '28px', height: '28px' }}
            >
              <FiX />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/**
 * Hook to access the toast notification system.
 * @returns {{ addToast: Function }}
 */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
}
