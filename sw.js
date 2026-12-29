/* Sự kiện MKT — service worker: chỉ lưu file của app (cùng nguồn, GET); trang chính luôn lấy bản mới trước, mất mạng mới dùng bản lưu.
   Dữ liệu (POST tới Apps Script) không qua đây. */
var C = 'ehapp-v98', NG = 'eh-nguoi-90';   /* NG: nhân vật 3D, chất liệu và mô hình của phòng, khoảng 6 MB, tải một lần rồi giữ qua các bản app */
var SHELL = ['./', './index.html', './ui2.js', './phong.js', './vat3d.js', './that.js', './do-that.js', './tinh.js', './dien.js', './thuc-hanh.js', './cu-dong.js', './nguoi.js', './san-pham.js', './bo-tri.js', './ban-ve.js', './phieu.js', './thu-nho.js', './huong-dan.html', './huong-dan-app.js', './mau/phieu-bo-tri.xlsx', './manifest.webmanifest', './img/mani.svg', './img/icon-192.png', './img/icon-512.png'];
self.addEventListener('install', function(e){ e.waitUntil(caches.open(C).then(function(c){ return c.addAll(SHELL).catch(function(){}); })); self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k !== C && k !== NG; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener('fetch', function(e){
  var r = e.request; if (r.method !== 'GET') return;
  var u = new URL(r.url); if (u.origin !== location.origin) return;
  if (/\/dang-ky\//.test(u.pathname)) return;   /* trang đăng ký công khai: luôn lấy thẳng từ mạng */
  if (/\/dang-ky\//.test(u.pathname)) return;   /* trang đăng ký công khai: luôn lấy thẳng từ mạng */
  if (/\/dang-ky\//.test(u.pathname)) return;   /* trang đăng ký công khai: luôn lấy thẳng từ mạng */
  /* thư viện 3D không đổi giữa các bản: lấy bản lưu trước để mở app nhanh */
  if (/\/(lib3|nguoi|that)\//.test(u.pathname)){ var K = /\/(nguoi|that)\//.test(u.pathname) ? NG : C; e.respondWith(caches.match(r).then(function(m){ return m || fetch(r).then(function(res){ if (res && res.ok){ var cp = res.clone(); caches.open(K).then(function(c){ c.put(r, cp); }); } return res; }); })); return; }
  e.respondWith(fetch(r.mode === 'navigate' || /\.(html|js|webmanifest)(\?|$)/.test(u.pathname + u.search) ? new Request(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : r).then(function(res){ if (res && res.ok){ var cp = res.clone(); caches.open(C).then(function(c){ c.put(r, cp); }); } return res; })
    .catch(function(){ return caches.match(r).then(function(m){ return m || caches.match('./index.html'); }); }));
});
