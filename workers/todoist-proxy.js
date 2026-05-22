/**
 * ╔══════════════════════════════════════════════════════════╗
 * ║  Todoist CORS Proxy — Cloudflare Worker (free tier)      ║
 * ║                                                          ║
 * ║  Deploy steps:                                           ║
 * ║  1. Sign up free at https://workers.cloudflare.com       ║
 * ║  2. Create a new Worker                                  ║
 * ║  3. Paste this entire file into the editor               ║
 * ║  4. Add a secret: Settings → Variables → Add variable    ║
 * ║       Name:  TODOIST_TOKEN                               ║
 * ║       Value: your Todoist API token                      ║
 * ║  5. Save & Deploy                                        ║
 * ║  6. Copy the worker URL (e.g. https://xxx.workers.dev)   ║
 * ║  7. Paste it into CONFIG.todoist.proxyUrl in config.js   ║
 * ╚══════════════════════════════════════════════════════════╝
 *
 * Security: The worker only proxies requests to api.todoist.com.
 * Your token is stored as a Cloudflare secret — never in your repo.
 */

const ALLOWED_ORIGIN = '*'; // Restrict to your GitHub Pages URL for extra security
                             // e.g. 'https://yourusername.github.io'

const TODOIST_BASE   = 'https://api.todoist.com/rest/v2/';

export default {
  async fetch(request, env) {

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: corsHeaders(),
        status: 204,
      });
    }

    // Only allow GET
    if (request.method !== 'GET') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    // Extract the ?url= param
    const incoming = new URL(request.url);
    const targetUrl = incoming.searchParams.get('url');

    if (!targetUrl) {
      return json({ error: 'Missing ?url= parameter' }, 400);
    }

    // Validate it's a Todoist URL
    if (!targetUrl.startsWith(TODOIST_BASE)) {
      return json({ error: 'Only Todoist API URLs are allowed' }, 403);
    }

    // Proxy the request with the token from secrets
    let apiResponse;
    try {
      apiResponse = await fetch(targetUrl, {
        headers: {
          'Authorization': `Bearer ${env.TODOIST_TOKEN}`,
          'Content-Type':  'application/json',
        },
      });
    } catch (err) {
      return json({ error: 'Upstream request failed', detail: err.message }, 502);
    }

    const data = await apiResponse.text();

    return new Response(data, {
      status:  apiResponse.status,
      headers: {
        'Content-Type': 'application/json',
        ...corsHeaders(),
      },
    });
  },
};

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin':  ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders() },
  });
}
