/**
 * todos.js — Todoist REST API v2 (free plan supported)
 * Docs: https://developer.todoist.com/rest/v2/
 *
 * CORS note: Todoist blocks direct browser requests.
 * Options (in order of preference):
 *   A) Set CONFIG.todoist.proxyUrl to a Cloudflare Worker (see README).
 *   B) Leave proxyUrl blank → demo data is shown with a setup hint.
 */

window.TodosModule = (() => {

  const container = () => document.getElementById('todo-list');
  const hint      = () => document.getElementById('todo-hint');

  function renderError(msg) {
    container().innerHTML = `<div class="empty-state"><span>✅</span>${msg}</div>`;
  }

  function renderTasks(tasks) {
    if (!tasks.length) {
      container().innerHTML = `<div class="empty-state"><span>🎉</span>All done!</div>`;
      return;
    }

    // Sort: priority desc, then content asc
    tasks.sort((a, b) => a.priority - b.priority || a.content.localeCompare(b.content));
    // Note: Todoist p1=4, p2=3, p3=2, p4=1 (inverted) — normalise
    tasks.forEach(t => { t._pDisplay = 5 - t.priority; }); // 1=highest displayed

    const html = tasks.slice(0, CONFIG.todoist.maxItems).map((t, i) => {
      const pLabel = t._pDisplay <= 2 ? ['', 'P1', 'P2', 'P3', 'P4'][t._pDisplay] : '';
      const pClass = `priority-${t.priority}`;
      return `
        <div class="todo-item" data-id="${escAttr(t.id)}" style="animation-delay:${i * 60}ms"
             role="checkbox" aria-checked="false" tabindex="0">
          <div class="todo-item__check"></div>
          <div class="todo-item__label">${escHtml(t.content)}</div>
          ${pLabel ? `<span class="todo-item__priority ${pClass}">${pLabel}</span>` : ''}
        </div>`;
    }).join('');

    container().innerHTML = html;
    attachCheckListeners();
  }

  function attachCheckListeners() {
    container().querySelectorAll('.todo-item').forEach(el => {
      const toggle = () => {
        el.classList.toggle('done');
        el.querySelector('.todo-item__check').textContent = el.classList.contains('done') ? '✓' : '';
        el.setAttribute('aria-checked', String(el.classList.contains('done')));
      };
      el.addEventListener('click', toggle);
      el.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); }});
    });
  }

  function isConfigured() {
    return CONFIG.todoist.token && CONFIG.todoist.token !== 'YOUR_TODOIST_API_TOKEN';
  }

  async function fetchTasks() {
    const { token, filter, proxyUrl } = CONFIG.todoist;

    // Build URL — use proxy if provided
    const apiUrl  = `https://api.todoist.com/rest/v2/tasks?filter=${encodeURIComponent(filter)}`;
    const fetchUrl = proxyUrl ? `${proxyUrl}?url=${encodeURIComponent(apiUrl)}` : apiUrl;

    try {
      const res = await fetch(fetchUrl, {
        headers: proxyUrl
          ? {}  // proxy forwards auth
          : { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const tasks = await res.json();
      renderTasks(tasks);
    } catch (err) {
      console.error('[Todos] Fetch error:', err);
      renderError('Could not load tasks.');
    }
  }

  function showDemoTasks() {
    const demo = [
      { id: '1', content: 'Buy groceries',           priority: 2 },
      { id: '2', content: 'Call the dentist',         priority: 3 },
      { id: '3', content: 'Review household budget',  priority: 1 },
      { id: '4', content: 'Water the plants',         priority: 4 },
      { id: '5', content: 'Book car service',         priority: 2 },
    ];
    renderTasks(demo);
    hint().hidden = false;
    const btn = document.getElementById('todo-auth-btn');
    btn.textContent = 'Connect Todoist →';
    btn.href = 'https://app.todoist.com/app/settings/integrations/developer';
    btn.target = '_blank';
  }

  function init() {
    if (!isConfigured()) {
      showDemoTasks();
      return;
    }
    fetchTasks();
    // Refresh every 5 minutes
    setInterval(fetchTasks, 5 * 60_000);
  }

  function escHtml(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function escAttr(str) { return escHtml(str); }

  return { init };

})();
