import { useState, useEffect, useRef } from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import './NetworkStatus.css';

// How long the "You're Connected Again." alert stays on screen
const ONLINE_ALERT_MS = 3000;
// Must match the exit transition in NetworkStatus.css
const EXIT_ANIMATION_MS = 350;

export default function NetworkStatus() {
  const [statusType, setStatusType] = useState('offline');
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const { refreshProducts } = useProducts();
  const { refreshCart } = useCart();

  // Keep the latest refresh functions in refs.
  // BUG FIXED: these functions get a new identity on every render. They used to be effect
  // dependencies, so as soon as the refresh below updated the app, the effect re-ran, its cleanup
  // cancelled the "hide" timer, and the "Connected Again" alert stayed on screen forever.
  const refreshProductsRef = useRef(refreshProducts);
  const refreshCartRef = useRef(refreshCart);
  refreshProductsRef.current = refreshProducts;
  refreshCartRef.current = refreshCart;

  const hideTimerRef = useRef(null);
  const unmountTimerRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const clearTimers = () => {
      clearTimeout(hideTimerRef.current);
      clearTimeout(unmountTimerRef.current);
      cancelAnimationFrame(rafRef.current);
    };

    const showAlert = (type) => {
      clearTimers();
      setStatusType(type);
      setMounted(true);
      // next frame so the slide-in transition runs
      rafRef.current = requestAnimationFrame(() => setVisible(true));
    };

    const hideAlert = () => {
      setVisible(false);
      unmountTimerRef.current = setTimeout(() => setMounted(false), EXIT_ANIMATION_MS);
    };

    const handleOnline = () => {
      showAlert('online');
      // Auto-sync fresh data when back online
      if (typeof refreshProductsRef.current === 'function') refreshProductsRef.current();
      if (typeof refreshCartRef.current === 'function') refreshCartRef.current();
      // The "connected" alert removes itself automatically
      hideTimerRef.current = setTimeout(hideAlert, ONLINE_ALERT_MS);
    };

    const handleOffline = () => {
      // Stays visible while the device is offline
      showAlert('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Opened while already offline
    if (typeof navigator !== 'undefined' && navigator.onLine === false) handleOffline();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearTimers();
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      className={`network-status-capsule ${statusType} ${visible ? 'visible' : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className="network-icon-wrap">
        {statusType === 'offline' ? (
          <WifiOff size={16} className="network-icon" />
        ) : (
          <Wifi size={16} className="network-icon" />
        )}
      </span>
      <span className="network-text">
        {statusType === 'offline' ? "You're Offline Right Now." : "You're Connected Again."}
      </span>
    </div>
  );
}
