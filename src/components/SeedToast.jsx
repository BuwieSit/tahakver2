import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Leaf } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

/**
 * Displays a floating seed award notification.
 * @param {'success'|'error'} type
 * @param {number} amount - Seeds earned (success only).
 * @param {string} label - Action label, such as "Ad Click".
 * @param {string} message - Optional error message.
 * @param {Function} onDismiss - Called after the toast auto-dismisses.
 */
export default function SeedToast({ type = 'success', amount, label, message, onDismiss }) {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(true);
  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onDismissRef.current?.();
    }, type === 'error' ? 4000 : 2500);

    return () => clearTimeout(timer);
  }, [type]);

  if (!visible) return null;

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      aria-live={type === 'error' ? 'assertive' : 'polite'}
      aria-atomic="true"
      className={`pointer-events-none fixed left-4 right-4 top-24 z-[10001] mx-auto flex w-fit max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold shadow-lg animate__animated animate__fadeInRight motion-reduce:animate-none sm:left-auto sm:right-4 ${
        type === 'success'
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-red-200 bg-red-50 text-red-700'
      }`}
    >
      {type === 'success' ? (
        <>
          <span className="shrink-0">+{Number(amount).toLocaleString()}</span>
          <Leaf size={16} className="shrink-0 text-emerald-600" aria-hidden="true" />
          <span className="min-w-0 break-words">{label}</span>
          <span className="sr-only">seeds</span>
        </>
      ) : (
        <>
          <AlertCircle size={16} className="shrink-0 text-red-500" aria-hidden="true" />
          <span className="min-w-0 break-words">{message ?? t.seedToastFailure}</span>
        </>
      )}
    </div>
  );
}
