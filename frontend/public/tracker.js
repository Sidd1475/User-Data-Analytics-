(function () {
  // Configurable API endpoint from script tag, fallback to localhost:5000
  const currentScript = document.currentScript;
  const API_ENDPOINT = currentScript 
    ? currentScript.getAttribute('data-api-url') || 'http://localhost:5000/api/events'
    : 'http://localhost:5000/api/events';

  // Simple UUID generator for sessions
  function generateSessionId() {
    try {
      if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
      }
    } catch (e) {}
    
    let d = new Date().getTime();
    let d2 = (typeof performance !== 'undefined' && performance.now && (performance.now() * 1000)) || 0;
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      let r = Math.random() * 16;
      if (d > 0) {
        r = (d + r) % 16 | 0;
        d = Math.floor(d / 16);
      } else {
        r = (d2 + r) % 16 | 0;
        d2 = Math.floor(d2 / 16);
      }
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }

  // Session management: localStorage
  let sessionId = localStorage.getItem('flowlens_session_id');
  if (!sessionId) {
    sessionId = generateSessionId();
    localStorage.setItem('flowlens_session_id', sessionId);
  }

  // Get current page url (path is cleaner for local dashboard displays)
  function getPageUrl() {
    return window.location.pathname || '/';
  }

  // Send event helper
  function sendEvent(payload) {
    const data = JSON.stringify(payload);
    
    // Use fetch with keepalive: true, fallback to beacon or standard fetch
    if (typeof fetch === 'function') {
      fetch(API_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: data,
        keepalive: true
      }).catch(err => console.error('[FlowLens] Ingest failed:', err));
    } else if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      navigator.sendBeacon(API_ENDPOINT, data);
    }
  }

  // 1. Track Page View
  function trackPageView() {
    const payload = {
      session_id: sessionId,
      event_type: 'page_view',
      page_url: getPageUrl(),
      timestamp: new Date().toISOString()
    };
    sendEvent(payload);
  }

  // 2. Track Click Events
  function trackClick(e) {
    // Record pageX and pageY coordinates (relative to the whole document)
    // to keep tracking scroll-invariant.
    const payload = {
      session_id: sessionId,
      event_type: 'click',
      page_url: getPageUrl(),
      timestamp: new Date().toISOString(),
      x: e.pageX,
      y: e.pageY
    };
    sendEvent(payload);
  }

  // Initialize tracking
  if (document.readyState === 'complete') {
    trackPageView();
  } else {
    window.addEventListener('load', trackPageView);
  }

  window.addEventListener('click', trackClick);
  
  console.log('[FlowLens] Analytics tracker initialized. Session ID:', sessionId);
})();
