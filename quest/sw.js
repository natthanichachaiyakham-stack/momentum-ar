// Physics Quest AR — เก็บไฟล์ไว้ในเครื่อง เปิดใช้ได้แม้เน็ตหลุด
const V = 'pq-v3';
const CORE = ['./', './index.html', './app.js', './kit.js', './data.js', './qrdata.js', './u1.js', './u1extra.js', './arena.js', './u2.js', './u3.js', './u4.js', './u5.js', './u6.js', './u7.js'];
const CDN = [
  'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',
  'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js',
  'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => Promise.allSettled([...CORE, ...CDN].map((u) => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pq-') && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  if (same) {
    // ไฟล์ของเรา: เอาฉบับใหม่จากเน็ตก่อน ถ้าไม่มีเน็ตใช้ฉบับที่เก็บไว้
    e.respondWith(fetch(req).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(V).then((c) => c.put(req, cp)); } return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'))));
  } else if (/cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(url.host)) {
    // ไลบรารีและฟอนต์: ใช้ที่เก็บไว้ก่อน (ไม่เปลี่ยนแปลง)
    e.respondWith(caches.match(req).then((r) => r || fetch(req).then((res) => { const cp = res.clone(); caches.open(V).then((c) => c.put(req, cp)); return res; })));
  }
});
