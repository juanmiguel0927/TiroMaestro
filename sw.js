/* ==========================================
   TIRO MAESTRO - SERVICE WORKER (MODO OFFLINE / PWA)
   ========================================== */

const CACHE_NAME = 'tiro-maestro-v44';

const CORE_ASSETS = [
    './',
    './index.html',
    './manifest.json',
    './assets/img/ICO.jpeg',
    './assets/img/icon-192.png',
    './assets/img/icon-512.png',
    './css/main.css',
    './css/tm-theme.css',
    './js/config.js',
    './js/settings.js',
    './js/profile.js',
    './js/module-bridge.js',
    './js/app.js',
    './modules/diamantes/index.html',
    './modules/diamantes/styles.css',
    './modules/diamantes/app.js',
    './modules/diamantes/realism.js',
    './modules/examen/index.html',
    './modules/examen/styles.css',
    './modules/examen/app.js',
    './modules/examen/realism.js',
    './modules/entrenamiento/index.html',
    './modules/entrenamiento/styles.css',
    './modules/entrenamiento/data.js',
    './modules/entrenamiento/app.js',
    './modules/entrenamiento/realism.js',
    './modules/tecnica/index.html',
    './modules/tecnica/styles.css',
    './modules/tecnica/app.js',
    './modules/tecnica/vision-engine.js',
    './modules/tecnica/realism.js',
    './modules/tecnica/aim-trainer.js',
    './modules/bandas/index.html',
    './modules/bandas/styles.css',
    './modules/bandas/shared.js',
    './modules/bandas/slicers.js',
    './modules/bandas/strokemaster.js',
    './modules/bandas/positionmaster.js',
    './modules/bandas/realism.js'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => Promise.all(
                CORE_ASSETS.map((url) =>
                    fetch(url, { cache: 'reload' })
                        .then((res) => { if (res && res.ok) return cache.put(url, res); })
                        .catch(() => {})
                )
            ))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        ).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    const reqUrl = new URL(event.request.url);
    const isSameOrigin = reqUrl.origin === self.location.origin;

    // Network-First real (sin caché HTTP obsoleta en archivos propios): siempre trae lo último de GitHub
    event.respondWith(
        fetch(event.request, isSameOrigin ? { cache: 'no-cache' } : undefined).then((response) => {
            if (response && response.status === 200) {
                const clone = response.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
            }
            return response;
        }).catch(() => caches.match(event.request, { ignoreSearch: true }))
    );
});
