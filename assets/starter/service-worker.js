// travel-guide-pwa-builder: public starter v2
// Keep APP_SHELL a JSON list. Run refresh_starter.py after editing public files.
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./trip-state.js",
  "./data/trip-data.js",
  "./manifest.webmanifest",
  "./icons/app-icon.svg"
];
const RELEASE_ID = '__STARTER_RELEASE__';
const SHELL_DIGESTS = {};
const scope = new URL('./', self.location.href);
const publicPaths = new Set(APP_SHELL.map((path) => new URL(path, scope).pathname));
const CACHE_PREFIX = `travel-guide:${encodeURIComponent(scope.pathname)}:__TRIP_ID__:`;
const PRECACHE = `${CACHE_PREFIX}${RELEASE_ID}-precache`;

async function verifyFile(cache, path) {
  const response = await cache.match(path, { ignoreVary: true });
  if (!response?.ok) throw new Error('Missing public file: ' + path);
  const hash = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
  const hex = Array.from(new Uint8Array(hash), (n) => n.toString(16).padStart(2, '0')).join('');
  if (hex !== SHELL_DIGESTS[path]) throw new Error('Mixed offline release: ' + path);
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(PRECACHE);
    try {
      const requests = APP_SHELL.map((path) => new Request(new URL(path, scope), {
        cache: 'reload', credentials: 'omit', mode: 'same-origin', redirect: 'error',
      }));
      await cache.addAll(requests);
      await Promise.all(APP_SHELL.map((path) => verifyFile(cache, path)));
    } catch (error) {
      await caches.delete(PRECACHE);
      throw error;
    }
  })());
});
self.addEventListener('message', (event) => {
  if (event.data?.type === 'ACTIVATE_UPDATE') self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const keys = windows.length ? [] : await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith(CACHE_PREFIX) && key !== PRECACHE
          && /^[0-9a-f]{20}-precache$/.test(key.slice(CACHE_PREFIX.length)))
        .map((key) => caches.delete(key)),
    );
    await self.clients.claim();
  })());
});

async function cachedAppShell() {
  const cache = await caches.open(PRECACHE);
  const cached = await cache.match('./index.html', { ignoreVary: true });
  return cached || new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><h1>旅行路书</h1><p>离线安装尚未完成，请恢复网络并在线打开一次。</p>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Explicit public allowlist: never cache API/auth/member responses.
  if (url.origin !== scope.origin || !publicPaths.has(url.pathname)) return;

  if (request.mode === 'navigate') {
    event.respondWith(cachedAppShell());
    return;
  }

  event.respondWith((async () => {
    // The current worker owns one whole release. A global caches.match can
    // silently serve an older file with the same unversioned starter name.
    const cache = await caches.open(PRECACHE);
    const cached = await cache.match(request, { ignoreVary: true });
    if (cached) return cached;
    // Do not mix a newly deployed unversioned file into an old cached shell.
    // Close old tabs and install a complete release; this starter has no
    // manifest-aware same-version repair UI.
    return new Response('Core offline asset missing. Reopen online after updating the complete guide.', {
      status: 503, statusText: 'Incomplete offline release',
    });
  })());
});
