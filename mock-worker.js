import { initState, respond } from './mock-api.js';

const scope = self.registration.scope;
const storeKey = new URL('mock-data-v1', scope).href;
self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

async function handle(request) {
  const cache = await caches.open('web-todo-w15');
  const saved = await cache.match(storeKey);
  let state;
  if (saved) {
    state = await saved.json();
  } else {
    const seed = await fetch(new URL('initial.json', scope));
    if (!seed.ok) return seed;
    state = initState(await seed.json());
  }
  const result = await respond(request, state);
  if (result.ok && (!saved || request.method !== 'GET')) {
    await cache.put(storeKey, Response.json(state));
  }
  return result;
}

// 序列化读写，防止并发提交从同一份旧快照各自生成新列表。
let tail = Promise.resolve();
self.addEventListener('fetch', (event) => {
  if (!event.request.url.startsWith(scope + 'api/')) return;
  const result = tail.then(() => handle(event.request));
  tail = result.catch(() => {});
  event.respondWith(result);
});
