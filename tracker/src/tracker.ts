(function () {
  const ENDPOINT = (window as any).__ATK_ENDPOINT__ || 'http://localhost:3001/api/events';
  const SESSION_KEY = 'atk_session_id';
  const SESSION_TS_KEY = 'atk_session_id_ts';
  const SESSION_TTL = 30 * 60 * 1000;
  const RETRY_KEY = 'atk_retry_queue';
  const DEBOUNCE_MS = 100;

  interface EventPayload {
    session_id: string;
    event_type: 'page_view' | 'click';
    page_url: string;
    timestamp: string;
    coordinates?: {
      x: number;
      y: number;
      viewport_width: number;
      viewport_height: number;
    };
  }

  function getSessionId(): string {
    const stored = localStorage.getItem(SESSION_KEY);
    const ts = localStorage.getItem(SESSION_TS_KEY);

    if (stored && ts && Date.now() - Number(ts) < SESSION_TTL) {
      localStorage.setItem(SESSION_TS_KEY, String(Date.now()));
      return stored;
    }

    const id = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, id);
    localStorage.setItem(SESSION_TS_KEY, String(Date.now()));
    return id;
  }

  function enqueueForRetry(payload: EventPayload): void {
    try {
      const raw = localStorage.getItem(RETRY_KEY);
      const queue: EventPayload[] = raw ? JSON.parse(raw) : [];
      queue.push(payload);
      localStorage.setItem(RETRY_KEY, JSON.stringify(queue.slice(-20)));
    } catch {}
  }

  function flushRetryQueue(): void {
    try {
      const raw = localStorage.getItem(RETRY_KEY);
      if (!raw) return;
      const queue: EventPayload[] = JSON.parse(raw);
      if (!queue.length) return;
      localStorage.removeItem(RETRY_KEY);
      queue.forEach((p) => sendEvent(p));
    } catch {}
  }

  function sendEvent(payload: EventPayload): void {
    const body = JSON.stringify(payload);

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => enqueueForRetry(payload));

    if ((window as any).__ATK_DEBUG__) {
      console.log('[tracker]', payload);
    }
  }

  function trackPageView(): void {
    sendEvent({
      session_id: getSessionId(),
      event_type: 'page_view',
      page_url: window.location.href,
      timestamp: new Date().toISOString(),
    });
  }

  let clickTimer: ReturnType<typeof setTimeout> | null = null;

  function trackClick(e: MouseEvent): void {
    if (clickTimer) clearTimeout(clickTimer);
    clickTimer = setTimeout(() => {
      const target = e.target as HTMLElement;
      if (!target) return;

      sendEvent({
        session_id: getSessionId(),
        event_type: 'click',
        page_url: window.location.href,
        timestamp: new Date().toISOString(),
        coordinates: {
          x: Math.round(e.clientX),
          y: Math.round(e.clientY),
          viewport_width: window.innerWidth,
          viewport_height: window.innerHeight,
        },
      });
    }, DEBOUNCE_MS);
  }

  function init(): void {
    flushRetryQueue();
    trackPageView();
    document.addEventListener('click', trackClick, { passive: true });
    window.addEventListener('popstate', trackPageView);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
