// 한 번 열면 인터넷 없이도 켜진다. 파일을 고치면 npm run stamp로 VERSION을 바꾼다.
const VERSION = '6d402f4762c2';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'fonts/do-hyeon-korean-400-normal.woff2', 'fonts/do-hyeon-latin-400-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
  'js/main.js', 'js/ask.js', 'js/words.js', 'js/progress.js', 'js/journey.js', 'js/gift.js', 'js/report.js', 'js/art-more.js', 'js/vehicles.js', 'js/drive.js', 'js/worlds.js', 'js/store.js', 'js/sound.js', 'js/art.js', 'js/ui.js', 'js/echo.js', 'js/parent.js', 'js/install.js', 'js/library.js', 'js/backup.js',
  'js/scenes/village.js', 'js/scenes/stop.js', 'js/scenes/wash.js', 'js/scenes/bells.js', 'js/scenes/bear.js', 'js/scenes/cinema.js',
];
const CACHE = `train-village-${VERSION}`;

self.addEventListener('install', e => {
  // 전부 받아야만 새 판으로 바뀐다. 받다가 끊기면 쓰던 판이 그대로 남는다.
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('train-village-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// 갤러리의 공유로 받은 영상을 js/store.js와 같은 저장소에 넣는다. 낱말은 페이지가 나중에 붙인다.
async function receive(request) {
  try {
    const files = (await request.formData()).getAll('videos').filter(f => f.size);
    const db = await new Promise((ok, no) => {
      const r = indexedDB.open('train-village', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('clips', { keyPath: 'id' });
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    });
    const t = db.transaction('clips', 'readwrite'), now = Date.now();
    files.forEach((f, i) => t.objectStore('clips').put({ id: now + i, name: f.name, blob: f, words: null }));
    await new Promise((ok, no) => { t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); });
    db.close();
    return Response.redirect('./?shared', 303);
  } catch { return Response.redirect('./', 303); }
}
self.addEventListener('fetch', e => {
  if (e.request.method === 'POST' && e.request.url === new URL('share', registration.scope).href) return e.respondWith(receive(e.request));
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
