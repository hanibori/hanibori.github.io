/* 이세계 사주 · 서비스 워커 */
var VER = 'isekai-saju-v17';
var SHELL = [
  './',
  './index.html',
  './today.html',
  './zodiac-2027.html',
  './samjae-2027.html',
  './css/vn.css?v=10',
  './css/style.css?v=31',
  './css/extra.css?v=1',
  './css/samjae.css?v=1',
  './js/lunar-data.js?v=4',
  './js/saju.js?v=6',
  './js/today.js?v=1',
  './js/zodiac-2027.js?v=2',
  './js/samjae-2027.js?v=1',
  './js/ui.js?v=22',
  './js/ziwei.js?v=6',
  './js/ziwei-ui.js?v=10',
  './assets/vn/atelier.webp',
  './assets/vn/lumi-warm.webp',
  './assets/vn/lumi-play.webp',
  './assets/vn/lumi-sharp.webp',
  './assets/vn/lumi-awaken.webp',
  './assets/vn/icon-192.png',
  './js/vn-facts.js?v=2',
  './js/vn-content.js?v=2',
  './js/vn-content2.js?v=2',
  './js/vn-content3.js?v=2',
  './js/vn.js?v=6',
  './js/vn-report.js?v=2',
  './assets/vn/icons/total.webp?v=1',
  './assets/vn/icons/love.webp?v=1',
  './assets/vn/icons/money.webp?v=1',
  './assets/vn/icons/packpok.webp?v=1',
  './assets/vn/icons/newyear.webp?v=1',
  './assets/vn/icons/compat.webp?v=1',
  './assets/vn/icons/ziwei.webp?v=1'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VER).then(function (c) {
      return Promise.all(SHELL.map(function (u) {
        return c.add(u).catch(function () { });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VER; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== location.origin) return;

  /* 페이지 이동: 네트워크 우선, 실패하면 캐시 */
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(VER).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (r) { return r || caches.match('./index.html'); });
      })
    );
    return;
  }

  /* 정적 자원: 캐시 우선 + 백그라운드 갱신 */
  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(VER).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
