/* v7.0 — THU NHỎ TỆP IN KHỔ LỚN (chạy nền trong Worker, nhận { buf, w, h }, trả { px, w, h, goc } hoặc { loi })
   Backdrop, standee xuất PNG có thể tới 500 triệu điểm ảnh: Google Drive không tạo ảnh xem trước, trình duyệt cũng không mở thẳng được.
   Tệp này giải nén và đọc TỪNG HÀNG, cộng dồn vào ảnh nhỏ, nên chỉ tốn vài hàng điểm ảnh trong bộ nhớ. Chỉ nhận PNG 8 bit không đan xen (kiểu xuất thường dùng). */
var KENH = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
async function thuNhoPng(b, W0, H0) {
  var dv = new DataView(b.buffer, b.byteOffset, b.byteLength); if (b.length < 60 || dv.getUint32(0) !== 0x89504E47) throw new Error('không phải PNG');
  var w = dv.getUint32(16), h = dv.getUint32(20), ct = b[25], n = KENH[ct]; if (b[24] !== 8 || b[28] || !n || !w || !h) throw new Error('kiểu PNG chưa hỗ trợ');
  var idat = [], pal = null, tr = null, p = 8;
  while (p + 8 <= b.length) { var len = dv.getUint32(p), loai = dv.getUint32(p + 4), d = b.subarray(p + 8, p + 8 + len); if (loai === 0x49444154) idat.push(d); else if (loai === 0x504C5445) pal = d; else if (loai === 0x74524E53) tr = d; else if (loai === 0x49454E44) break; p += 12 + len; }
  if (!idat.length || (ct === 3 && !pal)) throw new Error('tệp thiếu dữ liệu ảnh');
  var k = Math.min(1, W0 / w, H0 / h), W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k)), buoc = Math.max(1, Math.floor(1 / k / 4)), cot = Math.ceil(w / buoc), vt = new Uint32Array(cot), ra = new Uint32Array(cot), i, x;
  for (i = 0; i < cot; i++) { x = i * buoc; vt[i] = x * n; ra[i] = Math.min(W - 1, Math.floor(x * W / w)) * 3; }
  var tong = new Float64Array(W * 3), dem = new Uint32Array(W), px = new Uint8ClampedArray(W * H * 4), hang = w * n, truoc = new Uint8Array(hang), nay = new Uint8Array(hang), loc = -1, co = 0, y = 0, dong = 0;
  function xuat(yy) { var o = yy * W * 4; for (var c = 0; c < W; c++) { var m = dem[c] || 1; px[o] = tong[c * 3] / m; px[o + 1] = tong[c * 3 + 1] / m; px[o + 2] = tong[c * 3 + 2] / m; px[o + 3] = 255; o += 4; } tong.fill(0); dem.fill(0); }
  function mo() {   /* bỏ bộ lọc của hàng */
    var a, t, u, v, pa, pb, pc, q; if (loc === 1) for (a = n; a < hang; a++) nay[a] += nay[a - n]; else if (loc === 2) for (a = 0; a < hang; a++) nay[a] += truoc[a];
    else if (loc === 3) { for (a = 0; a < n; a++) nay[a] += truoc[a] >> 1; for (; a < hang; a++) nay[a] += (nay[a - n] + truoc[a]) >> 1; }
    else if (loc === 4) { for (a = 0; a < n; a++) nay[a] += truoc[a]; for (; a < hang; a++) { t = nay[a - n]; u = truoc[a]; v = truoc[a - n]; pa = u - v; pb = t - v; pc = pa + pb; if (pa < 0) pa = -pa; if (pb < 0) pb = -pb; if (pc < 0) pc = -pc; q = pa <= pb && pa <= pc ? t : pb <= pc ? u : v; nay[a] += q; } }
    else if (loc !== 0) throw new Error('hàng ảnh hỏng');
  }
  function cong() {
    var a, s, r, g, bl, al; for (a = 0; a < cot; a++) {
      s = vt[a]; al = 255; if (n >= 3) { r = nay[s]; g = nay[s + 1]; bl = nay[s + 2]; if (n === 4) al = nay[s + 3]; } else if (ct === 3) { var m = nay[s]; r = pal[m * 3]; g = pal[m * 3 + 1]; bl = pal[m * 3 + 2]; if (tr && m < tr.length) al = tr[m]; } else { r = g = bl = nay[s]; if (n === 2) al = nay[s + 1]; }
      if (al < 255) { r = (r * al + 255 * (255 - al)) / 255; g = (g * al + 255 * (255 - al)) / 255; bl = (bl * al + 255 * (255 - al)) / 255; } s = ra[a]; tong[s] += r; tong[s + 1] += g; tong[s + 2] += bl; dem[s / 3]++;
    }
  }
  var j = 0, doc = new ReadableStream({ pull: function (c) { if (j < idat.length) c.enqueue(idat[j++]); else c.close(); } }).pipeThrough(new DecompressionStream('deflate')).getReader();
  while (y < h) {
    var r = await doc.read(); if (r.done) break; var D = r.value, q = 0;
    while (q < D.length && y < h) {
      if (loc < 0) { loc = D[q++]; co = 0; continue; } var lay = Math.min(hang - co, D.length - q); nay.set(D.subarray(q, q + lay), co); co += lay; q += lay; if (co < hang) break;
      mo(); var yy = Math.min(H - 1, Math.floor(y * H / h)); if (yy !== dong) { xuat(dong); dong = yy; } if (y % buoc === 0 || h <= H) cong(); var tam = truoc; truoc = nay; nay = tam; loc = -1; y++;
    }
  }
  if (y < h * .98) throw new Error('tệp ảnh thiếu phần cuối'); xuat(dong); return { px: px, w: W, h: H, goc: [w, h] };
}
if (typeof WorkerGlobalScope !== 'undefined') onmessage = function (ev) { var d = ev.data; thuNhoPng(new Uint8Array(d.buf), d.w, d.h).then(function (r) { postMessage(r, [r.px.buffer]); }, function (e) { postMessage({ loi: String(e && e.message || e) }); }); };
if (typeof module !== 'undefined') module.exports = { thuNhoPng: thuNhoPng };
