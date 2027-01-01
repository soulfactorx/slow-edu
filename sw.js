// 한 번 열면 인터넷 없이도 켜진다. 파일을 고치면 npm run stamp로 VERSION을 바꾼다.
const VERSION = '4a7e355ce87c';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'fonts/do-hyeon-korean-400-normal.woff2', 'fonts/do-hyeon-latin-400-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
  'js/main.js', 'js/ask.js', 'js/store.js', 'js/sound.js', 'js/art.js', 'js/ui.js', 'js/echo.js', 'js/parent.js', 'js/install.js', 'js/backup.js',
  'js/scenes/village.js', 'js/scenes/load.js', 'js/scenes/bear.js', 'js/scenes/cinema.js',
];
const CACHE = `train-village-${VERSION}`;

self.addEventListener('install', e => {
  // 전부 받아야만 새 판으로 바뀐다. 받다가 끊기면 쓰던 판이 그대로 남는다.
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('train-village-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
