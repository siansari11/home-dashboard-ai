/**
 * calendar.js — Google Calendar API (free tier, OAuth2)
 * Uses the Google Identity Services (GIS) library loaded dynamically.
 * Docs: https://developers.google.com/calendar/api/v3/reference/events/list
 */

window.CalendarModule = (() => {

  let tokenClient = null;
  let accessToken = null;

  // ─── DOM helpers ──────────────────────────────────────────────
  const container = () => document.getElementById('calendar-events');
  const hint      = () => document.getElementById('calendar-hint');
  const authBtn   = () => document.getElementById('calendar-auth-btn');

  function renderError(msg) {
    container().innerHTML = `<div class="empty-state"><span>📅</span>${msg}</div>`;
  }

  function renderEvents(events) {
    if (!events.length) {
      container().innerHTML = `<div class="empty-state"><span>🎉</span>No upcoming events</div>`;
      return;
    }

    const html = events.map((ev, i) => {
      const start    = ev.start.dateTime ?? ev.start.date;
      const isAllDay = !ev.start.dateTime;
      const dateObj  = new Date(start);
      const timeStr  = isAllDay
        ? 'All day'
        : dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const dateStr  = dateObj.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

      return `
        <div class="event-item" style="animation-delay:${i * 60}ms">
          <div class="event-item__dot"></div>
          <div>
            <div class="event-item__time">${dateStr} · ${timeStr}</div>
            <div class="event-item__title">${escHtml(ev.summary ?? '(No title)')}</div>
            ${ev.location ? `<div class="event-item__sub">📍 ${escHtml(ev.location)}</div>` : ''}
          </div>
        </div>`;
    }).join('');

    container().innerHTML = html;
  }

  async function fetchEvents() {
    const now     = new Date().toISOString();
    const ahead   = new Date();
    ahead.setDate(ahead.getDate() + CONFIG.google.daysAhead);
    const timeMax = ahead.toISOString();

    const params = new URLSearchParams({
      calendarId:   'primary',
      timeMin:       now,
      timeMax:       timeMax,
      singleEvents: 'true',
      orderBy:      'startTime',
      maxResults:    String(CONFIG.google.maxEvents),
      key:           CONFIG.google.apiKey,
    });

    try {
      const res  = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${params}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      renderEvents(data.items ?? []);
    } catch (err) {
      console.error('[Calendar] Fetch error:', err);
      renderError('Could not load events.');
    }
  }

  function requestToken() {
    if (!tokenClient) return;
    tokenClient.requestAccessToken({ prompt: '' });
  }

  function loadGIS() {
    return new Promise((resolve) => {
      if (window.google?.accounts) { resolve(); return; }
      const s  = document.createElement('script');
      s.src    = 'https://accounts.google.com/gsi/client';
      s.async  = true;
      s.defer  = true;
      s.onload = resolve;
      document.head.appendChild(s);
    });
  }

  function isConfigured() {
    return CONFIG.google.clientId && CONFIG.google.clientId !== 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';
  }

  async function init() {
    if (!isConfigured()) {
      renderError('Google Calendar not configured.<br><small>Edit <code>js/config.js</code> to add your credentials.</small>');
      hint().hidden = false;
      authBtn().textContent = 'Setup instructions →';
      authBtn().href = 'https://developers.google.com/calendar/api/quickstart/js';
      authBtn().target = '_blank';
      return;
    }

    // Check for saved token
    const saved = sessionStorage.getItem('gcal_token');
    if (saved) accessToken = saved;

    await loadGIS();

    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: CONFIG.google.clientId,
      scope:     'https://www.googleapis.com/auth/calendar.readonly',
      callback:  (resp) => {
        if (resp.error) {
          renderError('Authentication failed.');
          return;
        }
        accessToken = resp.access_token;
        sessionStorage.setItem('gcal_token', accessToken);
        hint().hidden = true;
        fetchEvents();
        // Refresh every 10 min
        setInterval(fetchEvents, 10 * 60_000);
      },
    });

    if (accessToken) {
      fetchEvents();
      setInterval(fetchEvents, 10 * 60_000);
    } else {
      renderError('Click below to connect your calendar.');
      hint().hidden = false;
      authBtn().addEventListener('click', (e) => { e.preventDefault(); requestToken(); });
    }
  }

  function escHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  return { init };

})();
