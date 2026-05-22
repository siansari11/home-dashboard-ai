/**
 * ╔═══════════════════════════════════════════════════════════╗
 * ║              DASHBOARD CONFIGURATION                      ║
 * ║  Edit this file to personalise your dashboard.            ║
 * ║  No other file needs touching for basic setup.            ║
 * ╚═══════════════════════════════════════════════════════════╝
 */

window.CONFIG = {

  // ─── Location (for weather) ────────────────────────────────
  // Find your coordinates: https://latlong.net
  location: {
    lat:  52.32,    // Michendorf, Brandenburg
    lon:  13.03,
    name: 'Michendorf',
  },

  // ─── Google Calendar ───────────────────────────────────────
  // Steps:
  //   1. Go to https://console.cloud.google.com
  //   2. Create a project → Enable "Google Calendar API"
  //   3. Create an OAuth 2.0 Client ID (Web application)
  //   4. Add https://<your-github-username>.github.io to Authorised JS origins
  //   5. Paste your Client ID and API Key below
  google: {
    clientId: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com',
    apiKey:   'YOUR_GOOGLE_API_KEY',
    // How many upcoming days to show
    daysAhead: 7,
    // Max events to display
    maxEvents: 8,
  },

  // ─── Todoist ───────────────────────────────────────────────
  // Steps:
  //   1. Log in to todoist.com → Settings → Integrations → Developer
  //   2. Copy your API token below
  //   3. CORS note: Todoist doesn't support direct browser calls without
  //      a proxy. A free Cloudflare Worker proxy template is included
  //      in README.md. Alternatively set useProxy: false and tasks
  //      show as demo data.
  todoist: {
    token:    'YOUR_TODOIST_API_TOKEN',
    // Filter string (Todoist filter syntax). Examples:
    //   'today | overdue'   — today and overdue
    //   '#Work & today'     — Work project, today
    //   'p1 | p2'           — high priority
    filter:   'today | overdue',
    maxItems: 10,
    // Set to your Cloudflare Worker URL if you set one up, else leave ''
    proxyUrl: '',
  },

  // ─── Recipes ───────────────────────────────────────────────
  // Uses TheMealDB free tier — no API key needed.
  // Categories to randomly pull from (must match TheMealDB category names):
  recipes: {
    categories: ['Chicken', 'Beef', 'Vegetarian', 'Pasta', 'Seafood', 'Dessert'],
    // How many recipe cards to show (duplicated for infinite scroll)
    count: 12,
    // Re-fetch interval in minutes (0 = only on load)
    refreshMinutes: 60,
  },

  // ─── Quote ─────────────────────────────────────────────────
  // Uses quotable.io — free, no key needed.
  quote: {
    // Tags to filter by. Leave empty for any quote.
    // Full tag list: https://api.quotable.io/tags
    tags: '',  // e.g. 'wisdom,life'
    // Rotate quote every N minutes (0 = only on load)
    rotateMinutes: 30,
  },

  // ─── Display ───────────────────────────────────────────────
  display: {
    // Time format: '24h' or '12h'
    timeFormat: '24h',
    // Temperature unit: 'C' or 'F'
    tempUnit: 'C',
  },

};
