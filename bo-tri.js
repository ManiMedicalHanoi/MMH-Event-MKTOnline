/* Sự kiện MKT — BỐ TRÍ PHÒNG THEO TỪNG SỰ KIỆN (v5.2). Hàm thuần: không vẽ, không gọi máy chủ.
   Nguồn, ưu tiên từ trên xuống: ① bố trí đã lưu trong app (mặt bằng riêng, vị trí từng hạng mục) ② bảng "Thông tin làm việc với khách sạn" của file kế hoạch
   ③ mục Trưng bày, danh sách đồ MKT, địa điểm trong file kế hoạch ④ mặc định theo loại sự kiện.
   Đơn vị mét. x sang phải, z về phía người xem. r = góc xoay (số phần tư vòng); mặt trước của một vật hướng +z khi r = 0. Khối ghế nhìn về -z (sân khấu) khi r = 0. */
export const nz = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), Q = Math.PI / 2, r2 = x => Math.round(x * 100) / 100;
export const KIEU = { u: "Chữ U", lop: "Lớp học", rap: "Hàng ghế", nhom: "Bàn nhóm 6 người" };

/* ───────── đọc chữ trong file kế hoạch ───────── */
/* "H2m67 x W4m98", "L3.8m x H2.1m", "3,6m x 4,8m", "53x93 cm" ⇒ [cạnh dài, cạnh ngắn] theo mét */
export function dims(s) {
  s = String(s ?? ""); if (/px/i.test(s)) return null; const n = []; s.replace(/(\d+)\s*m(\d{1,2})(?!\d)|(\d+(?:[.,]\d+)?)/g, (a, m, c, v) => { n.push(m ? +m + +c / (c.length > 1 ? 100 : 10) : +v.replace(",", ".")); return a; });
  if (n.length < 2 || !/[x×*]/i.test(s)) return null; const k = /cm/i.test(s) ? .01 : 1, a = n[0] * k, b = n[1] * k; return a > .2 && b > .2 && a < 60 && b < 60 ? [Math.max(a, b), Math.min(a, b)] : null;
}
const num = (s, re) => { const m = nz(s).match(re); return m ? +m[1] : null; }, khong = s => /\b(ko|khong|k)\s*(can|set ?up|co|dung)\b|^\s*(khong|ko)\s*$/.test(nz(s));
/* "Sáng: … \n Chiều: …" ⇒ { Sáng, Chiều } */
export function buoi(s) { const o = {}; let k = ""; String(s ?? "").split(/\r?\n/).forEach(l => { const m = l.match(/^\s*(sáng|chiều|tối|ngày\s*\d+)\s*:\s*(.*)$/i); if (m) { k = m[1][0].toUpperCase() + m[1].slice(1).toLowerCase(); l = m[2]; } o[k] = (o[k] ? o[k] + "\n" : "") + l.trim(); }); return o; }
const kieu = s => { const x = nz(s); return /u[\s-]?shape|chu u\b/.test(x) ? "u" : /class ?room|lop hoc/.test(x) ? "lop" : /theat(er|re)|rap hat|hang ghe/.test(x) ? "rap" : /round|cluster|banquet|ban tron|ban nhom/.test(x) ? "nhom" : ""; };
/* "Bàn nhóm 6 người - 40 khách" ⇒ 40 (số lớn nhất); "5 bàn x 6 người" ⇒ 30 */
const khach = s => { const x = nz(s), m = x.match(/(\d+)\s*ban\s*(?:x|,|-|\*)?\s*(\d+)\s*(?:khach|pax|nguoi|cho\b|ghe\b)/), L = [...x.matchAll(/(\d+)\s*(?:khach|pax|nguoi|cho\b|hoc vien|ghe\b)/g)].map(q => +q[1]); return L.length ? Math.max(...L, m ? m[1] * m[2] : 0) : null; };
const MMH = /^(mani|mmh|mani medical.*)$/i, ten = s => { s = String(s).trim().replace(/\s+/g, " "); return MMH.test(s) ? "MANI" : s.length > 3 && s === s.toUpperCase() ? s.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase()) : s; };

/* p: { kind, target, people, venue, format, rows:[{group,item,val,status}], tasks:[{group,detail}], checklist:[{category,item,qty}], guests }
   ⇒ [{ n: buổi, k, cho, m, st, led, bd, … }] và `co` = những gì lấy được từ file kế hoạch */
export function docKeHoach(p) {
  const co = {}, R = (p.rows || []).filter(r => r && (r.item || r.val)), row = re => R.find(r => re.test(nz(r.item))), get = (r, b) => { if (!r) return null; const o = buoi(r.val); return b in o ? o[b] : "" in o ? o[""] : Object.keys(o).length === 1 && !b ? o[Object.keys(o)[0]] : null; };
  const g = row(/set ?up ban ghe|ban ghe$|kieu (ban|xep)|bo tri (ban|ghe)/), B = g ? Object.keys(buoi(g.val)).filter(Boolean) : [], bs = B.length > 1 ? B : [B[0] || ""];
  const T = (p.tasks || []).filter(t => /trung bay|gian hang|ban hang/.test(nz(t.group))), ban = []; let ciT = 0;
  if (p.kind !== "trienlam") T.forEach(t => String(t.detail || "").split(/\r?\n/).forEach(l => { const m = l.match(/^\s*([^:\d]{2,26}?)\s*:\s*(.+)$/); if (!m) return; const x = nz(m[2]), ci = x.match(/(\d+)\s*ban\s*(check|don|le tan|tiep)/), y = x.replace(/(\d+)\s*ban\s*(check|don|le tan|tiep)[^+,]*/g, ""), b = y.match(/(\d+)\s*ban\b/); if (ci) ciT += +ci[1]; const n = b ? +b[1] : /\bban (ban|trung|san)/.test(y) ? 1 : 0; if (n) ban.push([ten(m[1]), Math.min(n, 6)]); }));
  const sd = (p.checklist || []).filter(c => /80\s*x\s*200|^standee$|roll ?up/.test(nz(c.category)) || /80\s*x\s*200/.test(nz(c.item))).reduce((a, c) => a + (parseInt(c.qty, 10) || 1), 0);
  const F = bs.map(b => {
    const f = { n: b }, v = (re, k) => { const r = row(re), s = get(r, b); if (s == null || s === "") return null; if (k) co[k] = 1; return s; }; let s;
    if (g) { s = get(g, b) || ""; f.k = kieu(s); f.cho = khach(s) || 0; f.m = num(s, /tach (\d)\s*phong/) || 1; if (f.k) co.k = 1; if (f.cho) co.cho = 1; }
    if ((s = v(/^ban (chu toa|dien gia|bao cao|giang vien)/))) { f.ct = khong(s) ? 0 : 1; if (/goc trai/.test(nz(s))) f.goc = -1; if (/goc phai/.test(nz(s))) f.goc = 1; }
    if ((s = v(/buc (phat bieu|dien gia)/))) f.buc = khong(s) ? 0 : 1;
    if ((s = v(/^man hinh|^led|man (hinh )?led$/, "led"))) { f.led = dims(s); f.ledn = num(s, /(\d)\s*led/) || 1; if (!f.led) delete co.led; }
    if ((s = v(/san khau/, "st"))) f.st = khong(s) ? 0 : dims(s);
    const rb = row(/backdrop/); if ((s = v(/backdrop/, "bd"))) { f.bd = khong(s) ? 0 : dims(s); if (f.bd == null) delete co.bd; f.bdin = /trong phong/.test(nz(rb.group)); }
    if ((s = v(/ban ghe bo sung/))) f.ex = [num(s, /(\d+)\s*ban/) || 0, num(s, /(\d+)\s*ghe/) || 0];
    if ((s = v(/ban (trung bay|ban hang)/, "ban"))) f.bn = khong(s) ? 0 : num(s, /(\d+)/);
    if ((s = v(/reception|ban (check|don|le tan)/, "ci"))) f.ci = khong(s) ? 0 : num(s, /(\d+)/) || 1;
    if ((s = v(/tea ?break/))) f.tea = khong(s) ? 0 : 1; if ((s = v(/kich thuoc phong|dien tich phong/, "r"))) f.r = dims(s); if (sd) f.sd = sd;
    if (f.ci == null && ciT) { f.ci = ciT; co.ci = 1; } return f;
  });
  const own = ban.reduce((a, x) => a + x[1], 0); if (own) co.ban = 1;
  F.forEach(f => { if (own || f.bn != null) { const L = ban.map(x => x.slice()), more = (f.bn || 0) - own; if (more > 0) L.push(["", more]); f.ban = L; } delete f.bn; });
  const all = [p.venue, p.format, ...(p.tasks || []).map(t => t.group + ": " + t.detail)].join("\n");
  if (p.kind === "trienlam") { const c = all.match(/(?:gian hàng|gian|booth|vị trí)[^\n.;]{0,46}?\b([A-Z]{1,2}[- ]?\d{1,3}(?:\.\d)?)\b/), z = all.match(/\d+(?:[.,]\d+)?\s*m?\s*[x×]\s*\d+(?:[.,]\d+)?\s*m\b/i), a = !z && all.match(/(\d+)\s*(?:m2|m²|mét vuông)/i); F[0].gh = { ma: c ? c[1] : "", d: z ? dims(z[0]) : a ? [r2(+a[1] / 3), 3] : null }; if (c) co.ma = 1; if (F[0].gh.d) co.gh = 1; }
  if (!co.cho && p.guests) { const n = String(p.guests).match(/(\d+)\s*(?:\/\s*(\d+))?/); if (n && +(n[2] || n[1]) > 3 && p.kind !== "trienlam") { F[0].cho = +(n[2] || n[1]); co.cho = 1; } }
  return { F, co };
}

/* ───────── khối ghế ───────── */
const NX = 4.6, NZ = 2.65;   /* bàn nhóm: khoảng cách giữa hai bàn theo chiều ngang, chiều dọc */
const BAN = 1.83;   /* bàn hội nghị khách sạn: dài 1,83 m, 3 ghế */
export function khoi(b) {   /* ⇒ { S:[[x,z,r]], B:[[x,z,r,dài,sâu]], w, d } quanh tâm khối, nhìn về -z */
  const S = [], B = []; let w, d; const n = b.n;
  if (b.k === "u") {
    const de = b.de || (n <= 8 ? 2 : n > 26 ? 5 : 3), a = Math.ceil((n - de) / 2), p = b.p || BAN / 3, len = Math.max(a * p, BAN), in2 = b.hw || Math.max(1.3, de * p / 2 + .25), z0 = -len / 2; d = len + 1.7; w = in2 * 2 + 1.9;
    [-1, 1].forEach(s => { const nb = Math.max(1, Math.round(len / BAN)); for (let i = 0; i < nb; i++) B.push([s * (in2 + .05), z0 + (i + .5) * len / nb - .35, 1, len / nb, .6]); });
    B.push([0, len / 2 - .05, 0, in2 * 2 + .7, .6]);
    for (let i = 0; i < de; i++) S.push([(i - (de - 1) / 2) * Math.min(.9, (in2 * 2 - .1) / de), len / 2 + .57, 2]);
    for (let i = 0; i < a; i++) [-1, 1].forEach(s => { if (S.length < n) S.push([s * (in2 + .67), z0 + (i + .5) * len / a - .35, s > 0 ? -1.28 : 1.28]); });
  } else if (b.k === "lop") {
    const per = b.per || 3; if (b.o) {   /* từng bàn theo bản vẽ: [x, z, dài, số ghế] quanh tâm khối */
      const T = b.o.map(q => ({ x: q[0], z: q[1], l: q[2] || BAN, g: q[3] || Math.round((q[2] || BAN) / BAN * per) })); let du = b.n ? T.reduce((a, t) => a + t.g, 0) - b.n : 0; for (let i = T.length - 1; du > 0; i = i ? i - 1 : T.length - 1) if (T[i].g) { T[i].g--; du--; }
      T.forEach(t => { B.push([t.x, t.z, 0, t.l, .45]); for (let i = 0; i < t.g; i++) S.push([t.x + (i - (t.g - 1) / 2) * t.l / t.g, t.z + .56, 2]); }); w = d = 0;
    }
    else {
      let c = b.c || 0, t = b.t || 2; if (!c) { let best = 9e9; for (const [cc, tt] of [[1, 2], [2, 1], [2, 2], [3, 2], [4, 2]]) { const s = cc * tt * per, rr = Math.ceil(n / s), W = cc * tt * BAN + (cc - 1) * 1.3, D = rr * 1.45, sc = (rr * s - n) * .12 + Math.abs(Math.log(W / (D + 3.2))) * 2 + (cc === 1 && n > 14 ? 1 : 0) + (rr < 2 ? 1 : 0); if (sc < best) { best = sc; c = cc; t = tt; } } }
      const s = c * t * per, rr = Math.ceil(n / s), rw = t * BAN; w = c * rw + (c - 1) * 1.3; d = rr * 1.45; let k = 0;
      for (let r = 0; r < rr; r++) for (let q = 0; q < c; q++) { if (k >= n) break; const x = (q - (c - 1) / 2) * (rw + 1.3), z = -d / 2 + r * 1.45 + .4; for (let i = 0; i < t; i++) if (k + i * per < n) B.push([x + (i - (t - 1) / 2) * BAN, z, 0, BAN, .45]); for (let i = 0; i < t * per && k < n; i++, k++) S.push([x + (i - (t * per - 1) / 2) * BAN / per, z + .56, 2]); }
    }
  } else if (b.k === "nhom") {
    /* v9.0: MỌI GHẾ NHÌN LÊN SÂN KHẤU. Mỗi bàn 4 ghế ở cạnh sau, 2 ghế ở hai đầu bàn xoay chéo về phía bục; cạnh bàn phía sân khấu để trống cho người hướng dẫn đứng.
       Ghế: [x, z, góc, tầm với thêm tới mặt bàn]. b.c = số bàn mỗi hàng; không ghi thì chọn sao cho khu ghế gần vuông với sân khấu nhất */
    const tb = Math.ceil(n / 6); let tc = b.c || 0; if (!tc) { let best = 9e9; for (let c = 1; c <= Math.min(tb, 6); c++) { const s = Math.abs(Math.log(c * NX / (Math.ceil(tb / c) * NZ + 3.2))) + (c * Math.ceil(tb / c) - tb) * .02; if (s < best) { best = s; tc = c; } } } tc = Math.min(tc, tb);
    const tr = Math.ceil(tb / tc); w = tc * NX - .76; d = tr * NZ - 1.04;
    for (let t = 0; t < tb; t++) { const r = Math.floor(t / tc), k = r === tr - 1 ? tb - tc * (tr - 1) : tc, x = (t % tc - (k - 1) / 2) * NX, z = r * NZ - d / 2 + .5; B.push([x, z, 0, 2.5, 1]); for (let q = 0; q < 4; q++) S.push([x + (q - 1.5) * .6, z + .87, 2, 0]); [-1, 1].forEach(q => S.push([x + q * 1.62, z + .1, -q * 1.28, .1])); }
  } else { const per = n > 170 ? 20 : n > 90 ? 16 : n > 60 ? 12 : 10, rows = Math.ceil(n / per); w = per * .72 + 1.1; d = rows * .98; for (let q = 0; q < n; q++) { const r = Math.floor(q / per), c = q % per, x = (c - (per - 1) / 2) * .72 + (c >= per / 2 ? .55 : -.55); S.push([x, r * .98 - d / 2 + .5 - x * x * .01, 2 + x * -.014]); } }
  return { S: S.slice(0, b.o ? S.length : n), B, w, d };
}

/* ───────── tự xếp phòng từ số liệu (chưa có mặt bằng riêng). Theo cách MMH vẫn làm: LED ở sân khấu, backdrop + check-in + bàn trưng bày ngoài sảnh ───────── */
/* phòng có kích thước cho trước: số bàn mỗi hàng vừa bề ngang và vừa chiều sâu; không kê vừa ⇒ 0 */
function cotNhom(n, r) { const tb = Math.ceil(n / 6); for (let c = 1; c <= Math.min(tb, 8); c++) { const q = khoi({ k: "nhom", n, c }); if (q.w > r[0] - .8) break; if (q.d <= r[1] - 5.4) return c; } return 0; }
export function tuXep(kind, f, p) {
  const cho = f.cho || Math.max(p.target || 0, p.people || 0, kind === "trienlam" ? 1 : 6);
  if (kind === "trienlam") return gianHang(f, cho);
  const m = f.m || 1, dv = cho > 260 ? Math.ceil(cho / 200) : 1, n = Math.ceil(cho / dv), cn = f.r && (f.k || (kind === "workshop" ? "nhom" : "")) === "nhom" ? cotNhom(n, f.r) : 0, k = f.k || (kind === "workshop" ? (f.r && !cn ? "lop" : "nhom") : "rap"), led = f.led || [Math.min(4.4, 3 + n * .02), Math.min(2.5, 1.7 + n * .01)], bk = khoi({ k, n, c: cn || undefined }), lui = f.ct && k === "nhom" ? .85 : 0, st = f.st === 0 ? null : f.st || [Math.max(led[0] + 1.4, 4.8), 2.2], sd = st ? st[1] : .5;
  const inW = f.bdin && f.bd ? f.bd[0] + .9 : 0, W = f.r ? f.r[0] : Math.max(bk.w + 2.6, st ? st[0] + 2.4 : 0, led[0] + inW + 2.4, 8.4), ex = f.ex && f.ex[0] ? 1.7 : 0, nci = f.ci == null ? 1 : Math.min(f.ci, 4), D = f.r ? f.r[1] : Math.max(sd + 1.9 + lui + bk.d + 1.3 + ex, 8.8 + 2.05 * Math.max(0, nci - 1)), zb = -D / 2, DO = [], ghe = [], x0 = m > 1 ? W + .3 : 0, tuong = [], cua = [], san = [], nen = [];
  for (let q = 0; q < m; q++) {
    const cx = q * x0; san.push([cx, 0, W, D, "phong"]); tuong.push([cx - W / 2, -D / 2, cx + W / 2, -D / 2], [cx - W / 2, -D / 2, cx - W / 2, D / 2], [cx - W / 2, D / 2, cx + W / 2, D / 2]);
    if (q === m - 1) { const zc = D / 2 - 1.9; tuong.push([cx + W / 2, -D / 2, cx + W / 2, zc - .8], [cx + W / 2, zc + .8, cx + W / 2, D / 2]); cua.push([cx + W / 2, zc, 1, 1.6]); }
    const lx = inW ? cx + inW / 2 : cx; if (st) DO.push(["san", cx, zb + sd / 2 + .15, 0, { w: Math.min(inW ? led[0] + inW + 1.4 : st[0], W - 1), d: sd }]); DO.push(["led", lx, zb + .3, 0, { w: led[0], h: led[1], y: st ? .32 : 0 }]); if (inW) DO.push(["bd", lx - led[0] / 2 - .9 - f.bd[0] / 2, zb + .3, 0, { w: f.bd[0], h: f.bd[1], y: st ? .32 : 0 }]);
    const cs = f.goc || -1, sw = st ? Math.min(st[0], W - 1) : led[0]; if (f.buc !== 0) DO.push(["buc", cx - cs * (sw / 2 - .55), zb + sd * .72, 0, { y: st ? .32 : 0 }]); else DO.push(["bcv", cx - cs * (sw / 2 - .6), zb + sd * .6, 0, { y: st ? .32 : 0 }]);
    if (f.ct) DO.push(["ct", cx + cs * Math.min(W / 2 - 1.3, sw / 2 + 1.1), zb + sd + .9, cs < 0 ? .5 : -.5, {}]);
    const zg = zb + sd + 1.75 + lui + bk.d / 2; ghe.push({ k, n, ...(cn ? { c: cn } : {}), x: cx, z: Math.min(zg, D / 2 - ex - bk.d / 2 - .7), r: 0 });
    if (ex && q === 0) for (let i = 0; i < Math.min(f.ex[0], 8); i++) DO.push(["them", cx - W / 2 + 1.3 + i * 2.15, D / 2 - 1.15, 2, { g: Math.round(f.ex[1] / f.ex[0]) }]);
  }
  /* sảnh bên phải phòng */
  const bd = inW ? null : f.bd === 0 ? null : f.bd || [Math.min(5, 3.6 + n * .015), 2.5], ban = []; (f.ban || []).forEach(([who, c]) => { for (let i = 0; i < c; i++) ban.push(who); }); if (!f.ban) ban.push("MANI"); ban.sort((a, b) => (b === "MANI") - (a === "MANI")); const nb = Math.min(ban.length, 12), LW = Math.max(7.6, (bd ? bd[0] : 0) + 2.4), rx = (m - 1) * x0 + W / 2, DS = Math.max(D, 3.2 + Math.ceil(nb / 2) * 2.1 + 3), zs = zb; san.push([rx + LW / 2 + .02, zs + DS / 2, LW, DS, "sanh"]);
  if (bd) DO.push(["bd", rx + LW / 2 + .2, zs + .45, 0, { w: bd[0], h: bd[1] }]); for (let i = 0; i < nci; i++) DO.push(["ci", rx + 1.4, D / 2 - 5.3 - i * 2.05, 1, {}]);
  for (let i = 0; i < nb; i++) DO.push(["tb", rx + 4.1 + (i % 2) * 2.3, zs + 3.3 + Math.floor(i / 2) * 2.1, 0, { who: ban[i] }]); if (f.tea !== 0) DO.push(["tea", rx + LW - 2.1, zs + DS - 1, 0, {}]);
  DO.push(["po", rx + LW - .8, zs + DS - 3.1, 0, {}]); nen.push(["Sảnh đón khách", rx + LW / 2, zs + DS - 2.9, .5]); return { n: f.n || "", dv, san, tuong, cua, ghe, do: DO, nen, sd: f.sd, khung: null };
}
function gianHang(f, cho) {
  const [w, d] = (f.gh && f.gh.d) || [6, 3], dv = cho > 260 ? Math.ceil(cho / 200) : 1, ng = Math.ceil(cho / dv), rong = ng > 90 ? 9 : ng > 30 ? 6.5 : 4.2, W = Math.max(w + rong + 2.6, 10), D = d + rong + 1.6, z = -D / 2 + d / 2 + .8;
  return { n: "", dv, san: [[0, 0, W, D, "sanh"]], tuong: [], cua: [], ghe: [], do: [["gh", 0, z, 0, { w, d, ma: (f.gh && f.gh.ma) || "", ho: 1 }]], nen: [], sd: f.sd, dung: { n: Math.ceil(cho / dv), v: [[-W / 2 + .6, z + d / 2 + 1.5, W / 2 - .6, D / 2 - .5]] } };
}

/* chỗ đặt cho các hạng mục nhỏ mà mặt bằng chưa ghi: standee, poster, giá tờ rơi, bảng QR, bàn quà (chỉ vẽ khi sự kiện có hạng mục đó) */
const doi = (o, x, z, r = 0) => { const t = o.r * Q; return [o.x + x * Math.cos(t) + z * Math.sin(t), o.z - x * Math.sin(t) + z * Math.cos(t), o.r + r]; };
function boSung(c) {
  const co = t => c.do.some(o => o.t === t), g = t => c.do.find(o => o.t === t), them = (t, p, o) => c.do.push({ t, x: r2(p[0]), z: r2(p[1]), r: p[2], ...(o || {}) }), h = g("gh");
  if (h) {
    const w = h.w / 2, d = h.d / 2, s = Math.min(h.w, h.d) < 3.6, tw = clamp(h.w * .42, 1.2, 2.2); if (!co("bd")) them("bd", doi(h, 0, -d + .1), { w: h.w - .16, h: 2.35, y: .1, gh: 1 }); if (!co("led")) them("led", doi(h, h.mo === "l" ? w - .12 : -w + .12, -d * .25, h.mo === "l" ? -1 : 1), { w: s ? 1 : 1.5, h: s ? .56 : .84, y: 1.15, gh: 1 });
    if (!co("ci")) them("ci", doi(h, -w + tw / 2 + .12, d - .42), { w: tw, y: .1, gh: 1 }); if (!co("bcv")) them("bcv", doi(h, w * .38, d * .1), { y: .1 }); if (!co("qua")) them("qua", doi(h, w - .75, -d + .55), { y: .1, w: 1.2 });
    if (!co("sd")) them("sd", doi(h, w + .7, d - .1), {}); if (!co("sd") || c.do.filter(o => o.t === "sd").length < 2) them("sd", doi(h, -w - .7, d - .1), {}); if (!co("fl")) them("fl", doi(h, w - .5, d + .45), {}); if (!co("qr")) them("qr", doi(h, -w - .25, d + .75), {}); if (!co("po")) them("po", doi(h, w + 2.1, d + .3), {}); if (!co("tea")) { const s = c.san[0], p = doi(h, w + 3.2, d + 2.4, -1); them("tea", c.san.length === 1 && !c.map ? [clamp(p[0], s[0] - s[2] / 2 + .5, s[0] + s[2] / 2 - .5), clamp(p[1], s[1] - s[3] / 2 + 1.6, s[1] + s[3] / 2 - 1.6), p[2]] : p, {}); }
    return;
  }
  const bd = g("bd"), ci = c.do.filter(o => o.t === "ci"), tb = c.do.filter(o => o.t === "tb"), mn = tb.find(o => o.who === "MANI") || tb[0], sn = c.san.find(s => s[4] === "sanh") || c.san[0], led = g("led");
  if (!co("sd")) { const L = [], n = clamp(c.sd || 2, 1, 6); if (bd) [-1, 1].forEach(q => L.push(doi(bd, q * (bd.w / 2 + .62), .35))); c.cua.forEach(q => { const o = { x: q[0], z: q[1], r: q[2] }; L.push(doi(o, -q[3] / 2 - .75, .4), doi(o, q[3] / 2 + .75, .4)); }); if (led) [-1, 1].forEach(q => L.push(doi(led, q * (led.w / 2 + 1.5), 2.6))); const vuong = p => c.do.some(o => { if (/^(ct|kt|mq|cd|them)$/.test(o.t)) return Math.hypot(p[0] - o.x, p[1] - o.z) < 1.55; if (o.t !== "led") return 0; const t = -o.r * Q, x = p[0] - o.x, z = p[1] - o.z; return Math.abs(x * Math.cos(t) + z * Math.sin(t)) < o.w / 2 + 1.35 && Math.abs(-x * Math.sin(t) + z * Math.cos(t)) < 1.2; });   /* không đứng trước loa và màn hình */
    L.filter(p => !vuong(p)).slice(0, n).forEach(p => them("sd", p)); }
  if (!co("qr")) them("qr", ci[0] ? doi(ci[0], -2.1, .1) : [sn[0], sn[1], 0]); if (!co("qua")) { const l = ci[ci.length - 1]; them("qua", l ? doi(l, 1.75, 0) : [sn[0] + 1, sn[1], 0], { w: 1.2 }); }
  if (!co("fl")) them("fl", mn ? doi(mn, -1.42, 0) : [sn[0] - 1, sn[1], 0]); if (!co("po")) them("po", [sn[0] - sn[2] / 2 + 1, sn[1] + sn[3] / 2 - .9, 0]); if (!co("tm")) { const p = choThang(c); if (p) them("tm", p); }
}
/* v8.0: CỬA THANG MÁY ở mép sảnh, nơi khách bước vào. Chỗ đặt: sát mép không giáp hội trường, phía trước trống ít nhất 1,3 m; ưu tiên mép nhìn thấy mặt cửa, xa cửa hội trường. ⇒ [x, z, r] hoặc null khi không có sảnh */
export const TMR = 1.9;
export function choThang(c) {
  const s = c.san.find(q => q[4] === "sanh"), p = c.san.find(q => q[4] === "phong"); if (!s || !p || c.do.some(o => o.t === "gh")) return null; const [X, Z, W, D] = s, L = [], q = c.cua[0] || [p[0], p[1]];
  const giap = { d: Math.abs(Z - D / 2 - (p[1] + p[3] / 2)) < .3 && Math.abs(X - p[0]) < (W + p[2]) / 2 - .5, s: Math.abs(Z + D / 2 - (p[1] - p[3] / 2)) < .3 && Math.abs(X - p[0]) < (W + p[2]) / 2 - .5, p: Math.abs(X + W / 2 - (p[0] - p[2] / 2)) < .3 && Math.abs(Z - p[1]) < (D + p[3]) / 2 - .5, t: Math.abs(X - W / 2 - (p[0] + p[2] / 2)) < .3 && Math.abs(Z - p[1]) < (D + p[3]) / 2 - .5 };
  const nua = o => [Math.max(o.w || ({ tea: 3, tb: 1.86, ci: 1.86, qua: 1.2, sd: .85 })[o.t] || .8, .5) / 2, (o.d || .6) / 2], ket = (x, z, hx, hz) => c.do.reduce((a, o) => { if (o.t === "ng") return a; const t = Math.round(o.r || 0) % 2, h = nua(o), ox = t ? h[1] : h[0], oz = t ? h[0] : h[1], dx = Math.abs(o.x - x) - ox - hx, dz = Math.abs(o.z - z) - oz - hz; return Math.min(a, Math.max(dx, dz)); }, 3);
  const thu = (x, z, r, b) => { const f = [Math.sin(r * Q), Math.cos(r * Q)], ngang = r % 2, cx = x + f[0] * .75, cz = z + f[1] * .75, g = ket(cx, cz, ngang ? .85 : TMR / 2 + .1, ngang ? TMR / 2 + .1 : .85), xa = Math.hypot(x - q[0], z - q[1]); L.push([Math.min(g, .5) * 6 + (b === "d" ? 1.2 : b === "s" ? -2.2 : .3) + Math.min(xa, 9) * .12, x, z, r, g]); };
  for (let i = 0; i <= 12; i++) { const u = X - W / 2 + TMR / 2 + .15 + (W - TMR - .3) * i / 12, v = Z - D / 2 + TMR / 2 + .15 + (D - TMR - .3) * i / 12; if (!giap.d) thu(u, Z - D / 2 + .12, 0, "d"); if (!giap.s) thu(u, Z + D / 2 - .12, 2, "s"); if (!giap.p) thu(X + W / 2 - .12, v, 3, "p"); if (!giap.t) thu(X - W / 2 + .12, v, 1, "t"); }
  L.sort((a, b) => b[0] - a[0]); return L[0] ? [r2(L[0][1]), r2(L[0][2]), L[0][3]] : null;
}

/* ───────── v6.2: BẢN VẼ TỰ DỰNG (ban-ve.js). vo = kích thước phòng và sảnh; mọi hạng mục ghi rõ vị trí nên không tự bổ sung gì thêm (du = 1).
   Lưu gọn: { v:1, ca:[{ n, dv, vo:{W,D,LW,LD,cz} hoặc {W,D,gian:1}, vat:[[loại,x,z,góc,{…}]], ghe:[[kiểu,số chỗ,x,z,góc,{…}]] }] } ───────── */
/* vo.cua = [[tường, cách góc, rộng], …]. Tường (nhìn về sân khấu): p phải · t trái · s cuối phòng · d phía sân khấu. Cách góc = mét tới giữa cửa, đo từ góc phía sân khấu (tường bên) hoặc từ góc trái (hai tường ngang).
   vo.ben = sảnh ở phía nào: p (mặc định) · t · s. LW luôn là chiều ngang, LD chiều dọc của sảnh trên bản vẽ. Bố trí lưu trước v6.4 chỉ có cz (một cửa ở tường phải) */
export const cuaVo = v => v.gian ? [] : v.cua || [["p", r2((v.cz == null ? v.D / 2 - 1.9 : v.cz) + v.D / 2), 1.6]];
export const daiTuong = (v, b) => b === "p" || b === "t" ? v.D : v.W;
export function choCua(v, [b, p, w]) { const X = v.W / 2, Z = v.D / 2, L = daiTuong(v, b), q = clamp(p, Math.min(w / 2 + .1, L / 2), Math.max(L - w / 2 - .1, L / 2)); return b === "p" ? [X, r2(q - Z), 1, w] : b === "t" ? [-X, r2(q - Z), 3, w] : b === "s" ? [r2(q - X), Z, 0, w] : [r2(q - X), -Z, 2, w]; }
export function dungVo(v) {
  const { W, D, LW = 0, LD = 0, ben = "p" } = v, X = W / 2, Z = D / 2; if (v.gian) return { san: [[0, 0, W, D, "sanh"]], tuong: [], cua: [], nen: [] };
  const san = [[0, 0, W, D, "phong"]], nen = [], cua = cuaVo(v).map(q => choCua(v, q)), tuong = []; if (LW) { const x = ben === "t" ? -X - LW / 2 - .02 : ben === "s" ? X - LW / 2 : X + LW / 2 + .02, z = ben === "s" ? Z + LD / 2 + .02 : -Z + LD / 2; san.push([x, z, LW, LD, "sanh"]); nen.push(["Sảnh đón khách", ben === "s" ? x : r2(x - .02), ben === "s" ? z + LD * .1 : -Z + LD - 2.9, .5]); }
  [["d", -X, -Z, 1, 0], ["t", -X, -Z, 0, 1], ["s", -X, Z, 1, 0], ["p", X, -Z, 0, 1]].forEach(([b, x, z, dx, dz]) => { const L = daiTuong(v, b), r = { p: 1, t: 3, s: 0, d: 2 }[b]; let a = 0; const doan = (u, w) => { if (w - u > .05) tuong.push([r2(x + dx * u), r2(z + dz * u), r2(x + dx * w), r2(z + dz * w)]); }; cua.filter(q => q[2] === r).map(q => { const p = dx ? q[0] + X : q[1] + Z; return [p - q[3] / 2, p + q[3] / 2]; }).sort((m, n) => m[0] - n[0]).forEach(q => { doan(a, q[0]); a = Math.max(a, q[1]); }); doan(a, L); });
  return { san, tuong, cua, nen };
}
function moVo(c) {
  if (!c.vo) return c; const { vat = [], ghe = [], vo, ...m } = c, o = { ...m, vo, ...dungVo(vo), du: 1, dv: c.dv || 1, do: vat, ghe: ghe.map(g => ({ ...(g[5] || {}), k: g[0], n: g[1], x: g[2], z: g[3], r: g[4] || 0 })), khung: null };
  if (vo.gian) { const h = vat.find(q => q[0] === "gh"), z = h && !(h[3] % 4) ? h[2] + h[4].d / 2 + 1.5 : -vo.D / 2 + .6; o.dung = { v: [[-vo.W / 2 + .6, Math.min(z, vo.D / 2 - 1.4), vo.W / 2 - .6, vo.D / 2 - .5]] }; } return o;
}
/* phương án đang hiện (kết quả của boTri) ⇒ dạng lưu của bản vẽ. Phòng chữ nhật thì giữ kích thước để sửa được; mặt bằng theo bản vẽ riêng thì giữ nguyên tường */
export function rutGon(c) {
  const P = c.san.filter(s => s[4] === "phong"), S = c.san.filter(s => s[4] === "sanh"), vat = c.do.map(({ t, x, z, r, id, ...m }) => [t, r2(x), r2(z), r2(r || 0), m]), ghe = c.ghe.map(({ k, n, x, z, r, id, ...m }) => [k, n, r2(x), r2(z), r2(r || 0), m]), o = { n: c.n || "", dv: c.dv || 1, ...(c.mau ? { mau: c.mau } : {}), ...(c.kb ? { kb: c.kb } : {}) };
  let vo = c.vo || null; if (!vo && !c.map && !c.khung) { if (!P.length && S.length === 1 && c.san.length === 1 && !c.tuong.length) vo = { W: r2(S[0][2]), D: r2(S[0][3]), gian: 1 }; else if (P.length === 1 && !P[0][0] && !P[0][1] && S.length < 2 && c.tuong.length === 5 && c.cua.length === 1) vo = { W: r2(P[0][2]), D: r2(P[0][3]), LW: S[0] ? r2(S[0][2]) : 0, LD: S[0] ? r2(S[0][3]) : 0, cz: r2(c.cua[0][1]) }; }
  if (vo) return { ...o, vo: { ...vo }, vat, ghe }; const { san, tuong, cua, nen, khung, map, dung, yaw, pitch, h } = c; return JSON.parse(JSON.stringify({ ...o, du: 1, san, tuong, cua, nen, khung, map, dung, yaw, pitch, h, do: vat, ghe: c.ghe.map(({ id, ...g }) => g) }));
}
/* bản mẫu đủ mọi hạng mục thường có của một sự kiện MMH: dùng khi sự kiện chưa có file mặt bằng */
export const MAU = { rap: ["Hội thảo", "Hàng ghế, 60 chỗ", 60], lop: ["Lớp học", "Bàn dài, 36 chỗ", 36], u: ["Chữ U", "24 chỗ", 24], nhom: ["Workshop", "Bàn nhóm 6 người, 24 chỗ", 24], gh: ["Triển lãm", "Gian hàng 6 × 3 m", 24], trong: ["Phòng trống", "Tự đặt từng hạng mục", 0] };
const DAY = { ct: 1, ban: [["MANI", 1], ["Đại lý", 2]] };
function themDay(c) { const p = c.san.find(s => s[4] === "phong"), q = c.cua[0], n = (t, x, z, r) => c.do.push({ t, x: r2(x), z: r2(z), r }); if (!p) return; const W = p[2] / 2, D = p[3] / 2; n("kt", p[0] - W + 1.25, p[1] + D - 1.05, 2); n("mq", p[0] - W + .75, p[1] + D - 3.1, 2); if (q && c.san.some(s => s[4] === "sanh")) n("cd", q[0] + .95, q[1] + 1.35, 1); }
export function mau(key, cho, f = {}) {
  if (key === "trong") return { n: "", dv: 1, vo: { W: 12, D: 10, LW: 7.6, LD: 10, cz: 3.1 }, vat: [], ghe: [] };
  const n = cho || MAU[key][2], fair = key === "gh", c = tuXep(fair ? "trienlam" : "hoithao", fair ? { ...f, cho: n } : { ...DAY, ...f, k: key, cho: n, ct: key === "u" ? 0 : 1 }, { target: n }); c.do = c.do.map(o => ({ t: o[0], x: o[1], z: o[2], r: o[3] || 0, ...(o[4] || {}) })); themDay(c); boSung(c); return rutGon(c);
}

/* ───────── v7.0: NGƯỜI MMH Ở VỊ TRÍ CÔNG VIỆC + MẪU THẬT CHO TỪNG TẤM IN ─────────
   Vật "ng": n tên hiện trên nhãn, v vị trí công việc, x2 = 1 người của đơn vị khác. Tấm in (sd, po, bd, led): m = mã mẫu trong kho. L.ng = 1: danh sách người đã được chỉnh trong bản vẽ, không tự xếp thêm. */
/* vị trí công việc: [tên, mẫu nhận trong phần phân công của file kế hoạch, loại vật đứng cạnh] */
export const VTRI = [["MC", /\bmc\b|dan chuong trinh/, "san"], ["Check-in", /check ?-? ?in|le tan|phat (the|tai lieu)|bang ten/, "ci"], ["Kỹ thuật", /ky thuat|am thanh|anh sang|\bled\b|\bslide|zoom|livestream|may chieu/, "kt"], ["Chụp ảnh", /chup|quay (phim|video)|\bstory\b|media|hinh anh/, "mq"], ["Quà tặng", /\bqua\b|qua tang|khao sat|survey/, "qua"], ["Trưng bày", /trung bay|ban hang|tu van|gian hang|booth|gioi thieu san pham|\bsales?\b/, "tb"], ["Hướng dẫn thực hành", /thuc hanh|hands ?on|demo|ho tro hoc vien/, "g"], ["Đón khách", /don khach|don (bcv|bac si|dai bieu)|chi dan|huong dan khach/, "cua"], ["Tea break", /tea ?break|tiec|hau can/, "tea"], ["Điều phối", /dieu phoi|quan ly|phu trach chung|xu ly phat sinh|support|ho tro|giam sat/, "lp"]];
export const viTri = s => { const x = nz(s); return (VTRI.find(v => v[1].test(x)) || [""])[0]; };
/* chỗ đứng: cạnh đúng vật của vị trí đó, nhìn ra phía khách; nhiều người cùng chỗ thì đứng cách nhau 0,75 m */
export function choDung(c, v, co = []) {
  const k = (VTRI.find(x => x[0] === v) || VTRI[9])[2], g = t => c.do.filter(o => o.t === t), sn = c.san.find(s => s[4] === "sanh"), ph = c.san.find(s => s[4] === "phong") || c.san[0], gh = g("gh")[0], O = [], tai = (o, L) => o && L.forEach(p => O.push(doi(o, p[0], p[1], p[2] || 0)));
  if (gh) tai(gh, [[-gh.w * .22, gh.d / 2 + .55], [gh.w * .3, gh.d / 2 + .6], [gh.w * .05, gh.d / 2 + .95], [-gh.w * .42, gh.d / 2 + .9], [0, -.1]]);
  else if (k === "san") { const s = g("san")[0] || g("led")[0]; tai(s, [[-(s ? s.w || 3 : 3) / 2 - .55, (s && s.d || .6) / 2 - .2], [(s ? s.w || 3 : 3) / 2 + .55, (s && s.d || .6) / 2 - .2]]); }
  else if (k === "ci") g("ci").forEach(o => tai(o, [[-.42, -.74], [.4, -.74]])); else if (k === "tb") g("tb").sort((a, b) => (b.who === "MANI") - (a.who === "MANI")).forEach(o => tai(o, [[-.45, -.72], [.45, -.72]]));
  else if (k === "qua") g("qua").forEach(o => tai(o, [[0, -.68], [.75, -.68]])); else if (k === "kt") g("kt").forEach(o => tai(o, [[1.3, -.35], [-1.3, -.35]])); else if (k === "mq") g("mq").forEach(o => tai(o, [[.62, -.35], [-.7, -.35]])); else if (k === "tea") g("tea").forEach(o => tai(o, [[-1.95, 0], [1.95, 0]]));
  else if (k === "cua") c.cua.forEach(q => tai({ x: q[0], z: q[1], r: q[2] }, [[-q[3] / 2 - .35, 1.05], [q[3] / 2 + .35, 1.05]]));
  if (!gh && /^(g|lp|mq|kt)$/.test(k) && ph) { const X = ph[2] / 2 - .55, Z = ph[3] / 2; [[X, -Z * .1], [-X, -Z * .1], [X, Z * .3], [-X, Z * .3], [-X, -Z * .45]].forEach(p => O.push([ph[0] + p[0], ph[1] + p[1], p[0] > 0 ? 3 : 1])); }
  const n = sn || ph; if (n) for (let i = 0; i < 8; i++) O.push([n[0] - n[2] / 2 + 1.2 + (i % 4) * .8, n[1] + n[3] / 2 - 1.5 - Math.floor(i / 4) * .8, 0]);
  const L = c.do.filter(o => o.t === "ng").concat(co), W = c.san.filter(s => s[4] !== "duong"), vua = p => W.some(s => Math.abs(p[0] - s[0]) < s[2] / 2 - .2 && Math.abs(p[1] - s[1]) < s[3] / 2 - .2) && L.every(q => Math.hypot(q.x - p[0], q.z - p[1]) > .68), p = O.find(vua) || O[0] || [0, 0, 0];
  return { x: r2(p[0]), z: r2(p[1]), r: r2(((p[2] || 0) % 4 + 4) % 4) };
}
/* q: { n tên hiện, viec chữ phân công trong file kế hoạch, v tên vị trí ghi sẵn, o vị trí đứng nếu khác v, x2 } */
const xepNguoi = (c, ng) => ng.slice(0, 14).forEach(q => { const v = q.v || viTri(q.viec) || "Hỗ trợ"; c.do.push({ t: "ng", ...choDung(c, q.o || v), n: q.n, v, ...(q.x2 ? { x2: 1 } : {}) }); });
/* v9.6 (người dùng): hình người MMH theo giới tính. Hai người là nam, còn lại là nữ; từng người đổi được ở bảng bên phải khi chọn người đó trên bản vẽ (o.gt = "m" | "f").
   ⇒ 1 nữ, 0 nam, null = người của đơn vị khác (không áp dụng) */
const NAM_MMH = /(^| )giang$|^viet$|(^| )minh viet$/;
export const nuNg = o => o.x2 ? null : o.gt ? (o.gt === "m" ? 0 : 1) : NAM_MMH.test(nz(o.n).replace(/^(anh|mr\.?|ong) /, "").trim()) ? 0 : 1;
/* mẫu: { sd: [mã…], po: […], bd: […], led: […] } theo thứ tự ưu tiên của sự kiện; tấm đã chọn mẫu (kể cả chọn "chưa có mẫu" = "") thì giữ nguyên */
function ganMau(c, M) { Object.keys(M).forEach(t => { const L = c.do.filter(o => o.t === t && !(t === "bd" && o.gh)), da = L.filter(o => o.m).map(o => o.m), con = M[t].filter(m => !da.includes(m)); let i = 0; L.forEach(o => { if (o.m == null && (t === "sd" ? con[i] : M[t][0])) o.m = t === "sd" ? con[i++] : M[t][0]; }); }); }

/* ───────── ghép: bố trí đã lưu / file kế hoạch / mặc định ⇒ danh sách phương án (mỗi buổi một phương án) ───────── */
export function boTri(p) {
  const L = p.luu, plan = docKeHoach(p); if (p.coBd) plan.F.forEach(f => { if (f.bd == null) f.bd = p.coBd; }); let ca, src = Object.keys(plan.co).length ? "kh" : "md", F = plan.F;
  const day = !L && p.day && src === "md" && p.kind !== "trienlam"; if (day) F = F.map(f => ({ ...DAY, ...f }));
  if (L && L.ca) { ca = JSON.parse(JSON.stringify(L.ca)).map(moVo); src = "luu"; } else { if (L && L.f) { F = L.f.map((f, i) => ({ ...(F[i] || F[0]), ...f })); src = "luu"; } ca = F.map(f => tuXep(p.kind, f, p)); }
  ca.forEach((c, i) => {
    c.sd = c.sd || F[0].sd; c.cua = c.cua || []; c.tuong = c.tuong || []; c.nen = c.nen || []; c.do = (c.do || []).map(o => ({ t: o[0], x: o[1], z: o[2], r: o[3] || 0, ...(o[4] || {}) })); const ma = () => c.do.forEach((o, j) => { o.id = o.t + c.do.slice(0, j).filter(q => q.t === o.t).length; }), mv = (L && L.mv && L.mv[i]) || {}, dat = l => l.forEach(o => { const v = mv[o.id]; if (v) { o.x = v[0]; o.z = v[1]; if (v[2] != null) o.r = v[2]; } });
    const h0 = c.do.find(o => o.t === "gh"), p0 = h0 && [h0.x, h0.z]; ma(); dat(c.do); if (h0 && c.dung) { const x = h0.x - p0[0], z = h0.z - p0[1]; c.dung = { ...c.dung, v: c.dung.v.map(q => [q[0] + x, q[1] + z, q[2] + x, q[3] + z]) }; } if (day) themDay(c); if (!c.du) boSung(c); ma(); c.ghe = (c.ghe || []).map((g, j) => ({ ...g, id: "g" + j }));
    dat(c.do); dat(c.ghe);
  });
  ca.forEach(c => { if (p.mauIn) ganMau(c, p.mauIn); if (p.ng && p.ng.length && !(L && L.ng) && !c.do.some(o => o.t === "ng")) { xepNguoi(c, p.ng); c.do.filter(o => o.t === "ng").forEach((o, j) => { o.id = "ng" + j; }); } });
  return { ca, src, co: plan.co, F };
}
/* mã lưu trong đường dẫn */
export const maHoa = o => { const b = new TextEncoder().encode(JSON.stringify(o)); let s = ""; b.forEach(c => { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
export const giaiMa = s => { try { const b = atob(String(s).replace(/-/g, "+").replace(/_/g, "/")), o = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0)))); return o && o.v === 1 && (Array.isArray(o.ca) || Array.isArray(o.f)) ? o : null; } catch { return null; } };
/* các dòng thông tin bố trí để hiện trong hồ sơ Địa điểm */
const m1 = x => String(r2(x)).replace(".", ","), kt = a => a ? `${m1(a[0])} × ${m1(a[1])} m` : "";
export function moTa(b, i) {
  const c = b.ca[i] || b.ca[0], f = b.F[i] || b.F[0] || {}, g = c.ghe, t = q => c.do.filter(o => o.t === q && !o.gh), by = {}, S = g.reduce((a, x) => a + khoi(x).S.length, 0) * (c.dv || 1), phong = c.san.filter(s => s[4] === "phong"), o = [];
  const uoc = q => b.src === "luu" || b.co[q] ? "" : " (tạm tính)"; if (g.length) o.push(["Kiểu xếp bàn ghế", [...new Set(g.map(x => KIEU[x.k]))].join(", ") + (g.length > 1 ? `, ${g.length} khu` : "") + uoc("k")], ["Số chỗ", S + " chỗ" + uoc("cho")]);
  if (phong.length && (b.src === "luu" || f.r)) o.push(["Kích thước phòng", phong.map(s => kt([s[2], s[3]])).join(" và ")]);
  if (b.src === "luu" && c.vo && !c.vo.gian) { if (c.vo.LW) o.push(["Sảnh đón khách", kt([c.vo.LW, c.vo.LD])]); o.push(["Cửa ra vào", c.cua.length ? c.cua.length + " cửa, rộng " + [...new Set(c.cua.map(q => String(q[3]).replace(".", ",") + " m"))].join(", ") : "chưa có"]); }
  if (t("san")[0] && (b.src === "luu" || f.st)) o.push(["Sân khấu", kt([t("san")[0].w, t("san")[0].d])]); if (t("led").length && (b.src === "luu" || f.led)) o.push(["Màn hình LED", t("led").map(x => kt([x.w, x.h])).join(", ")]);
  if (t("bd")[0] && (b.src === "luu" || f.bd)) o.push(["Backdrop", kt([t("bd")[0].w, t("bd")[0].h])]); if (t("ci").length && !uoc("ci")) o.push(["Bàn check-in", t("ci").length + " bàn"]);
  t("tb").forEach(x => { by[x.who || "Chưa ghi đơn vị"] = (by[x.who || "Chưa ghi đơn vị"] || 0) + 1; }); if (t("tb").length && !uoc("ban")) o.push(["Bàn trưng bày", Object.keys(by).map(k => k + " " + by[k] + " bàn").join(", ")]);
  const h = t("gh")[0]; if (h && (h.ma || !uoc("gh") || b.src === "kh")) { if (h.ma) o.push(["Vị trí gian hàng", h.ma]); o.push(["Kích thước gian hàng", kt([h.w, h.d]) + uoc("gh")]); if (c.map) o.push(["Khu triển lãm", c.map.length + 1 + " gian hàng"]); }
  return o;
}
export { Q };
