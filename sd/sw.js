const CACHE_VERSION = 'lab-virtual-ipas-sd-v14';
const CORE_ASSETS = [
    './',
    './index.html',
    './manifest.json',
    './assets/icon.svg',
    './assets/lab-ui.css',
    './assets/lab-shared.js',
    './assets/cover-seri-1.jpg',
    './assets/cover-seri-2.jpg',
    './assets/cover-seri-3.jpg',
    './assets/cover-seri-4.jpg',
    './lab_virtual_3d_ipas_sd_tubuh_manusia.html',
    './lab_virtual_3d_ipas_sd_tumbuhan_siklus_hidup.html',
    './lab_virtual_3d_ipas_sd_bumi_antariksa.html',
    './lab_virtual_3d_ipas_sd_fisika_dasar_energi.html'
];

const EXTERNAL_CDN_ASSETS = [
    'https://cdn.tailwindcss.com',
    'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js',
    'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js'
];

/**
 * Cloudflare Pages melakukan 308 redirect pada URL .html (mis. /file.html -> /file).
 * Chrome akan menolak respons cache dengan redirected=true saat navigasi (ERR_FAILED).
 * Fungsi ini membuat salinan Response bersih (redirected=false) sebelum disimpan ke cache.
 */
async function cleanResponseForCache(response) {
    if (!response || response.type === 'opaque') return response;
    if (!response.redirected) return response;
    const body = await response.clone().arrayBuffer();
    const headers = new Headers(response.headers);
    return new Response(body, {
        status: response.status,
        statusText: response.statusText,
        headers
    });
}

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_VERSION).then(async (cache) => {
            await Promise.allSettled(
                CORE_ASSETS.map(async (url) => {
                    try {
                        const res = await fetch(url, { redirect: 'follow' });
                        if (res && res.ok) {
                            const clean = await cleanResponseForCache(res);
                            await cache.put(url, clean);
                        }
                    } catch (e) { /* abaikan saat offline */ }
                })
            );
            await Promise.allSettled(
                EXTERNAL_CDN_ASSETS.map((url) =>
                    fetch(url, { mode: 'no-cors' })
                        .then((res) => cache.put(url, res))
                        .catch(() => {})
                )
            );
        }).then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))
            )
        ).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    // Navigasi halaman HTML: selalu Network-First agar tidak bentrok dengan 308 redirect Cloudflare Pages
    if (event.request.mode === 'navigate') {
        event.respondWith(
            fetch(event.request)
                .then(async (response) => {
                    if (response && response.ok) {
                        const clean = await cleanResponseForCache(response.clone());
                        caches.open(CACHE_VERSION).then((cache) => {
                            cache.put(event.request, clean).catch(() => {});
                        });
                    }
                    return response;
                })
                .catch(async () => {
                    const cached = await caches.match(event.request, { ignoreSearch: true });
                    if (cached) return cleanResponseForCache(cached);
                    const fallback = await caches.match('./index.html');
                    return fallback ? cleanResponseForCache(fallback) : Response.error();
                })
        );
        return;
    }

    // Aset statis (JS, CSS, gambar, CDN): Cache-First + refresh latar belakang
    event.respondWith(
        caches.match(event.request, { ignoreSearch: true }).then((cached) => {
            const networkFetch = fetch(event.request)
                .then(async (response) => {
                    if (response && (response.status === 200 || response.type === 'opaque')) {
                        const clean = await cleanResponseForCache(response.clone());
                        caches.open(CACHE_VERSION).then((cache) => {
                            cache.put(event.request, clean).catch(() => {});
                        });
                    }
                    return response;
                })
                .catch(() => cached);

            return cached || networkFetch;
        })
    );
});
