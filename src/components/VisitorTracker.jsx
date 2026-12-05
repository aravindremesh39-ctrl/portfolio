import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const VISITOR_ID_KEY = 'pf_vid';
const OPTOUT_KEY = 'pf_analytics_optout';

function getOrCreateAnonymousVisitorId() {
  try {
    let vid = localStorage.getItem(VISITOR_ID_KEY);
    if (!vid) {
      vid =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID().replace(/-/g, '')
          : `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(VISITOR_ID_KEY, vid);
    }
    return vid;
  } catch (_) {
    return null;
  }
}

function sendTrackingEvent(payload) {
  try {
    const body = JSON.stringify(payload);
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      const queued = navigator.sendBeacon('/api/analytics/track', blob);
      if (queued) return;
    }
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true
    }).catch(() => {});
  } catch (_) {
    // Never let analytics failures impact the user experience
  }
}

/**
 * Privacy-conscious public visitor & SPA pageview tracker.
 * - Excludes all /admin routes and ?preview=true frames.
 * - Respects Do Not Track (DNT) and local opt-out.
 * - Deduplicates React StrictMode double-mounts cleanly.
 */
const VisitorTracker = () => {
  const location = useLocation();
  const lastTrackedRef = useRef({ path: '', ts: 0 });

  const isExcluded =
    location.pathname.startsWith('/admin') ||
    location.search.includes('preview=true');

  useEffect(() => {
    if (isExcluded) return;
    if (typeof navigator !== 'undefined' && navigator.doNotTrack === '1') return;
    try {
      if (localStorage.getItem(OPTOUT_KEY) === '1') return;
    } catch (_) {}

    const visitorId = getOrCreateAnonymousVisitorId();
    if (!visitorId) return;

    const currentPath = location.pathname || '/';
    const now = Date.now();

    // Prevent duplicate pageview tracking from React 18 StrictMode double-effects (< 1.5s same path)
    if (
      lastTrackedRef.current.path === currentPath &&
      now - lastTrackedRef.current.ts < 1500
    ) {
      return;
    }

    lastTrackedRef.current = { path: currentPath, ts: now };

    sendTrackingEvent({
      visitorId,
      path: currentPath,
      referrer: typeof document !== 'undefined' ? document.referrer : '',
      screenWidth: typeof window !== 'undefined' ? window.innerWidth : null,
      eventType: 'pageview'
    });
  }, [location.pathname, isExcluded]);

  // Lightweight heartbeat every 90s while tab is visible for "Currently Active Visitors"
  useEffect(() => {
    if (isExcluded) return;
    if (typeof navigator !== 'undefined' && navigator.doNotTrack === '1') return;

    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      const visitorId = getOrCreateAnonymousVisitorId();
      if (!visitorId) return;

      sendTrackingEvent({
        visitorId,
        path: location.pathname || '/',
        screenWidth: typeof window !== 'undefined' ? window.innerWidth : null,
        eventType: 'heartbeat'
      });
    }, 90000);

    return () => clearInterval(interval);
  }, [location.pathname, isExcluded]);

  return null;
};

export default VisitorTracker;
