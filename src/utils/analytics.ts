function getOrCreateStorageId(storage: Storage, key: string): string {
  try {
    const existing = storage.getItem(key);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    storage.setItem(key, generated);
    return generated;
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function trackPageEvent(
  pagePath: string,
  eventType: 'pageview' | 'heartbeat' = 'pageview'
): void {
  const visitorId = getOrCreateStorageId(window.localStorage, 'sa_visitor_id');
  const sessionId = getOrCreateStorageId(window.sessionStorage, 'sa_session_id');

  fetch('/api/analytics/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      visitorId,
      sessionId,
      pagePath,
      eventType,
    }),
    keepalive: true,
  }).catch(() => {
    // Ignore transient analytics network failures
  });
}
