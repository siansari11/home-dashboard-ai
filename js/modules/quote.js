/**
 * quote.js — Daily quote from quotable.io (free, no key)
 * Rotates on a configurable interval. Caches to sessionStorage.
 */

window.QuoteModule = (() => {

  const CACHE_KEY = 'dashboard_quote';

  function render(text, author) {
    document.querySelector('.quote__text').textContent   = `"${text}"`;
    document.querySelector('.quote__author').textContent = `— ${author}`;
  }

  async function fetchQuote() {
    const tagParam = CONFIG.quote.tags ? `&tags=${CONFIG.quote.tags}` : '';
    const url = `https://api.quotable.io/random?minLength=60&maxLength=180${tagParam}`;

    try {
      const res  = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const quote = { text: data.content, author: data.author };
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(quote));
      render(quote.text, quote.author);
    } catch (err) {
      console.warn('[Quote] Fetch failed:', err.message);
      render('The secret of getting ahead is getting started.', 'Mark Twain');
    }
  }

  function init() {
    // Use cached quote for instant display, then refresh
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached) {
      try {
        const { text, author } = JSON.parse(cached);
        render(text, author);
      } catch (_) { /* ignore corrupt cache */ }
    }
    fetchQuote();

    // Rotate on interval if configured
    const mins = CONFIG.quote.rotateMinutes;
    if (mins > 0) {
      setInterval(fetchQuote, mins * 60_000);
    }
  }

  return { init };

})();
