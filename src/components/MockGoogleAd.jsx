import { useCallback, useEffect, useRef, useState } from 'react';
import { X, ExternalLink } from 'lucide-react';
import { supabase } from '../supaBaseClient';
import { awardSeeds } from '../utils/seedHelper';
import SeedToast from './SeedToast';
import { useLanguage } from '../contexts/LanguageContext';

const MockGoogleAd = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [toast, setToast] = useState(null);
  const nextToastId = useRef(0);
  const { t } = useLanguage();
  const toastCopy = useRef({
    adViewed: t.seedToastAdViewed,
    adViewError: t.seedToastAdViewError,
    adClick: t.seedToastAdClick,
    adClickError: t.seedToastAdClickError,
  });

  useEffect(() => {
    toastCopy.current = {
      adViewed: t.seedToastAdViewed,
      adViewError: t.seedToastAdViewError,
      adClick: t.seedToastAdClick,
      adClickError: t.seedToastAdClickError,
    };
  }, [t.seedToastAdClick, t.seedToastAdClickError, t.seedToastAdViewError, t.seedToastAdViewed]);

  const showToast = useCallback((notification) => {
    const id = ++nextToastId.current;
    setToast({ id, ...notification });
    return id;
  }, []);

  const replaceToast = useCallback((previousId, notification) => {
    if (nextToastId.current === previousId) showToast(notification);
  }, [showToast]);

  const dismissToast = useCallback((id) => {
    if (nextToastId.current !== id) return;
    setToast(current => current?.id === id ? null : current);
  }, []);

  useEffect(() => {
    // Show ad after a short delay to mimic real loading
    let isActive = true;
    const timer = setTimeout(() => {
      setIsVisible(true);
      const awardAdViewSeeds = async () => {
        const toastId = showToast({ type: 'success', amount: 5, label: toastCopy.current.adViewed });
        try {
          const { data: { user } = {} } = await supabase.auth.getUser();
          if (!user) {
            if (isActive) dismissToast(toastId);
            return;
          }

          const result = await awardSeeds(user.id, 5, 'ad_view');
          if (isActive && !result.ok) {
            replaceToast(toastId, { type: 'error', message: toastCopy.current.adViewError });
          }
        } catch {
          if (isActive) replaceToast(toastId, { type: 'error', message: toastCopy.current.adViewError });
        }
      };
      void awardAdViewSeeds();
    }, 1500);
    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [dismissToast, replaceToast, showToast]);

  const handleAdClick = async () => {
    const toastId = showToast({ type: 'success', amount: 20, label: toastCopy.current.adClick });
    try {
      const { data: { user } = {} } = await supabase.auth.getUser();
      if (!user) {
        dismissToast(toastId);
        return;
      }

      const result = await awardSeeds(user.id, 20, 'ad_click');
      if (!result.ok) {
        replaceToast(toastId, { type: 'error', message: toastCopy.current.adClickError });
      }
    } catch {
      replaceToast(toastId, { type: 'error', message: toastCopy.current.adClickError });
    }
  };

  return (
    <>
    {isVisible && <div className="fixed bottom-0 left-0 w-full z-[9999] animate__animated animate__slideInUp">
      {/* Close Button */}
      <button 
        onClick={() => setIsVisible(false)}
        className="absolute -top-8 right-4 bg-white/90 text-gray-500 hover:text-black p-1 rounded-t-lg shadow-lg border border-b-0 border-gray-200 transition-colors"
        title="Close Ad"
      >
        <X size={16} />
      </button>

      {/* Ad Container */}
      <div className="bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Ad Content */}
          <div className="flex items-center gap-4 flex-1">
            <div className="hidden sm:flex shrink-0 w-12 h-12 bg-emerald-100 rounded-lg items-center justify-center text-emerald-600 font-bold text-xl">
              T
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] font-bold px-1.5 py-0.5 border border-gray-400 text-gray-500 rounded uppercase tracking-tighter">Ad</span>
                <h4 className="text-sm font-bold text-blue-600 hover:underline cursor-pointer flex items-center gap-1">
                  Discover Mt. Banahaw's Best Kept Secrets <ExternalLink size={12} />
                </h4>
              </div>
              <p className="text-xs text-gray-600 line-clamp-1">
                Book your healing journey today. Experience forest bathing and traditional rituals starting at ₱1,200.
              </p>
            </div>
          </div>

          {/* CTA & Branding */}
          <div className="flex items-center gap-6">
            <button onClick={handleAdClick} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap">
              Visit Site
            </button>
            <div className="hidden lg:block text-right">
              <span className="text-[10px] text-gray-400 block uppercase tracking-widest">Ads by Google</span>
            </div>
          </div>

        </div>
      </div>
    </div>}
    {toast && (
      <SeedToast
        key={toast.id}
        type={toast.type}
        amount={toast.amount}
        label={toast.label}
        message={toast.message}
        onDismiss={() => dismissToast(toast.id)}
      />
    )}
    </>
  );
};

export default MockGoogleAd;
