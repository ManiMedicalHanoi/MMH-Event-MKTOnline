/* sa-ban.js — SA BÀN 3D + TRÌNH CHIẾU 3D của app Sự kiện MKT (v5.0, 24/12/2026).
   Ý chính: mỗi HẠT VÀNG = 1 khách đăng ký, mỗi HẠT XANH = 1 việc (màu theo trạng thái). Số hạt trên hình = đúng số trong dữ liệu; đổi cảnh thì chính các hạt đó bay sang chỗ mới.
   WebGL2 viết tay, không thư viện, không gọi mạng. App đưa dữ liệu qua sbData() (index.html); file này KHÔNG tự tính lại nghiệp vụ.
   window.SB3D = { ok(), mount(host, data, opt), show(data, opt), scenes(data) } — scenes() thuần dữ liệu, dùng cho tools/test-v5.cjs. */
(function(){
  "use strict";
  var BG = [.925, .949, .969], R = .5, GAP = 1.04, FOV = 30 * Math.PI / 180;
  var COL = { cust: "#F7CB15", done: "#2C4A5E", wait: "#8DBBDC", prog: "#4F7FA6", block: "#C2AC74", over: "#C0452F", todo: "#C3D0DB", line: "#5A84A6", plate: "#FFFFFF", mani: "#FFD400" };
  var ST = [["done", "Xong"], ["wait", "Chờ duyệt"], ["prog", "Đang làm"], ["block", "Pending"], ["over", "Trễ hạn"], ["todo", "Chưa làm"]];
  var hex = function(h){ return [1, 3, 5].map(function(i){ return parseInt(h.substr(i, 2), 16) / 255; }); };
  var RGB = {}; Object.keys(COL).forEach(function(k){ RGB[k] = hex(COL[k]); });
  var mix = function(a, b, k){ return [0, 1, 2].map(function(i){ return a[i] + (b[i] - a[i]) * k; }); };
  var esc = function(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var nf = function(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
  var RM = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var clamp = function(x, a, b){ return x < a ? a : x > b ? b : x; };
  var shorten = function(s, n){ s = String(s || "").replace(/\s*\((mẫu|MẪU)\)\s*$/, ""); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s; };

  /* ───────── HẠT: khách trước, việc sau (thứ tự cố định suốt mọi cảnh) ───────── */
  function beads(D){
    var B = [];
    D.events.forEach(function(e, k){ for (var i = 0; i < e.reg; i++) B.push({ k: "c", e: k, id: "c" + e.id + "/" + i }); });
    D.tasks.forEach(function(t){ B.push({ k: "t", e: t.e, t: t, id: "t" + t.id }); });
    /* số riêng của hạt tính từ mã của chính nó ⇒ thêm 1 khách thì các hạt khác không đổi chỗ */
    B.forEach(function(b){ var h = 2166136261; for (var i = 0; i < b.id.length; i++) h = Math.imul(h ^ b.id.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; b.s = ((h >>> 0) % 2147483646 + 1) / 2147483647; });
    return B;
  }
  var ORD = { done: 0, todo: 1, prog: 2, wait: 3, block: 4, over: 5 };
  var byState = function(B){ return function(a, b){ return ORD[B[a].t.st] - ORD[B[b].t.st]; }; };

  /* ───────── CÁC CẢNH: trả vị trí / màu từng hạt + hộp + nhãn + máy quay + chữ + nguồn số ───────── */
  function scenes(D, o){
    o = o || {}; var B = beads(D), N = B.length, E = D.events, only = o.only, nar = !!o.narrow, band = !!o.band;   /* band = khung thấp và rộng ở Tổng quan: cột thấp, giãn ngang; 2 = khung thấp trên điện thoại (cột cao hơn, vuốt ngang) */
    /* xếp các cột: máy tính 1 hàng ngang; điện thoại (khung dọc) nhiều hàng, hàng đầu ở gần */
    function grid(n, P, per, dz){ if (!nar || n <= per || n > per * 3) return { at: function(q){ return [-(n - 1) / 2 * P + q * P, 0]; }, W: n * P, D: 0 }; var R0 = Math.ceil(n / per); return { at: function(q){ var r = Math.floor(q / per), k = r === R0 - 1 ? n - per * (R0 - 1) : per; return [(q % per - (k - 1) / 2) * P, ((R0 - 1) / 2 - r) * dz]; }, W: per * P, D: (R0 - 1) * dz }; }
    var cust = E.map(function(){ return []; }), task = E.map(function(){ return []; });
    B.forEach(function(b, i){ (b.k === "c" ? cust : task)[b.e].push(i); });
    task.forEach(function(L){ L.sort(byState(B)); });
    var nCust = B.filter(function(b){ return b.k === "c"; }).length, nTask = N - nCust;
    var cnt = {}; ST.forEach(function(x){ cnt[x[0]] = D.tasks.filter(function(t){ return t.st === x[0]; }).length; });
    var colOf = function(i){ return B[i].k === "c" ? RGB.cust : RGB[B[i].t.st]; };

    function Scene(key, kick){ this.key = key; this.kick = kick; this.pos = new Float32Array(N * 3); this.col = new Float32Array(N * 4); this.used = new Uint8Array(N); this.box = []; this.lab = []; this.facts = []; this.dim = 0; }
    Scene.prototype.put = function(i, x, y, z, r, c){ var p = this.pos, q = this.col; c = c || colOf(i); p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; q[i * 4] = c[0]; q[i * 4 + 1] = c[1]; q[i * 4 + 2] = c[2]; q[i * 4 + 3] = r == null ? 1 : r; this.used[i] = 1; };
    Scene.prototype.stack = function(L, cx, cz, w, d, y0){ var self = this; L.forEach(function(i, n){ self.put(i, cx + (n % w - (w - 1) / 2) * GAP, (y0 || 0) + R + Math.floor(n / (w * d)) * GAP, cz + ((d - 1) / 2 - Math.floor(n / w) % d) * GAP); }); return L.length ? Math.ceil(L.length / (w * d)) * GAP : 0; };
    /* hạt không thuộc cảnh này: xếp thành tấm thảm phía sau, nhạt màu (vẫn đủ số hạt) */
    Scene.prototype.park = function(z0, width){ var self = this, L = [], cols = Math.max(12, Math.round((width || 60) / GAP)); for (var i = 0; i < N; i++) if (!this.used[i]) L.push(i); this.parked = L.length;
      L.forEach(function(i, n){ self.put(i, (n % cols - (cols - 1) / 2) * GAP, R * .5, z0 - Math.floor(n / cols) * GAP, .5, mix(colOf(i), BG, .74)); }); };
    Scene.prototype.slab = function(x, y, z, sx, sy, sz, c, a){ this.box.push([x, y, z, sx, sy, sz, c[0], c[1], c[2], a == null ? 1 : a]); };
    /* khung dây = mục tiêu */
    Scene.prototype.frame = function(x, z, w, h, d, c, th){ var X = w / 2, Z = d / 2, s = this; th = th || .09;
      [[-X, -Z], [X, -Z], [-X, Z], [X, Z]].forEach(function(p){ s.slab(x + p[0], h / 2, z + p[1], th, h, th, c, .9); });
      [0.02, h].forEach(function(y){ s.slab(x, y, z - Z, w, th, th, c, .9); s.slab(x, y, z + Z, w, th, th, c, .9); s.slab(x - X, y, z, th, th, d, c, .9); s.slab(x + X, y, z, th, th, d, c, .9); }); };
    Scene.prototype.label = function(x, y, z, html, cls, pr, go){ this.lab.push({ p: [x, y, z], h: html, c: cls || "", pr: pr || 0, go: go || "" }); };
    Scene.prototype.fact = function(l, v, how){ this.facts.push([l, v, how]); };

    var out = [], up = E.map(function(e, i){ return i; }).filter(function(i){ return !E[i].past; }), past = E.map(function(e, i){ return i; }).filter(function(i){ return E[i].past; });
    var SRC_REG = "Số đăng ký: file đăng ký đã kết nối của từng sự kiện (chưa có thì lấy CUSTOMER LIST trong file MKT Offline)", SRC_T = "Danh sách việc trong app (sheet TASKS), không tính việc Bỏ qua và dòng nhóm cha";
    var tall = E.reduce(function(m, e){ return Math.max(m, e.target, e.reg); }, 1), cw = clamp(Math.ceil(Math.sqrt(tall / 13)), 3, 14);

    /* 1 · MỞ ĐẦU: một quả cầu gồm mọi hạt */
    function sOpen(){
      var s = new Scene("open", "Mở đầu"), rad = Math.max(5, Math.cbrt(N) * .82), ga = Math.PI * (3 - Math.sqrt(5)), ord = B.map(function(b, i){ return i; }).sort(function(a, b){ return B[a].s - B[b].s; });
      ord.forEach(function(i, n){ var y = 1 - (n + .5) / N * 2, r = Math.sqrt(1 - y * y), a = ga * n, q = rad * (.82 + .18 * B[i].s); s.put(i, Math.cos(a) * r * q, rad + 2 + y * q, Math.sin(a) * r * q); });
      s.big = nf(E.length); s.unit = "sự kiện " + D.fy; s.text = nf(nCust) + " hạt vàng là khách đăng ký. " + nf(nTask) + " hạt còn lại là việc: xanh đậm đã xong, xám chưa làm, đỏ trễ hạn.";
      s.cam = { t: [0, rad + 1, 0], w: rad * 2.6, h: rad * 2.6, yaw: -.4, pitch: .16, spin: .1 };
      s.fact("Sự kiện", E.length, "Sự kiện " + D.fy + " có ngày và không bị huỷ"); s.fact("Khách đăng ký", nCust, SRC_REG + ", cộng mọi sự kiện"); s.fact("Việc", nTask, SRC_T); return s;
    }
    /* 2 · CẢ NĂM: mỗi sự kiện 1 cột khách + khung mục tiêu + tấm việc phía trước */
    function sYear(){
      var s = new Scene("year", "Các sự kiện"), n = E.length, tw = cw + 2, P = tw * GAP + 2.2, x0 = -(n - 1) / 2 * P, W = n * P, maxD = 0, maxH = 4;
      E.forEach(function(e, k){ var x = x0 + k * P, h = s.stack(cust[k], x, 0, cw, cw, .12), rows = Math.ceil(task[k].length / tw), zt = cw / 2 * GAP + 1.4, th = e.target ? Math.ceil(e.target / (cw * cw)) * GAP : 0;
        task[k].forEach(function(i, q){ s.put(i, x + (q % tw - (tw - 1) / 2) * GAP, .12 + R, zt + R + Math.floor(q / tw) * GAP); });
        var dep = cw * GAP + 1.4 + rows * GAP + .8; maxD = Math.max(maxD, dep);
        s.slab(x, .11, zt + rows * GAP / 2 - (cw * GAP + 1.4) / 2 + .1, tw * GAP + .8, .02, dep + .4, RGB.plate, 1);
        if (e.target) s.frame(x, 0, cw * GAP + .2, th + .12, cw * GAP + .2, RGB.line, .1);
        var H = Math.max(h, th) + 1.6; maxH = Math.max(maxH, H);
        s.label(x, H, 0, "<b>" + esc(shorten(e.name, 46)) + "</b><span>" + esc(e.dates) + " · " + esc(e.dday) + "</span>" + (e.target || e.reg ? "<i>" + nf(e.reg) + (e.target ? "/" + nf(e.target) : "") + " khách</i>" : ""), e.stuck ? "crit" : "", e.past ? 0 : 100 - k, "ev-" + e.id); });
      if (past.length && up.length){ var xt = x0 + (past.length - .5) * P; s.slab(xt, .07, maxD / 2 - cw / 2, .28, .14, maxD + cw + 2, RGB.mani, 1); s.label(xt, .6, maxD + .5, "<b>Hôm nay " + esc(D.todayTxt) + "</b>", "now", 200); }
      s.big = nf(up.length); s.unit = "sự kiện sắp tới"; s.title = "Các sự kiện " + D.fy;
      s.text = "Cột vàng là khách đã đăng ký, khung dây là mục tiêu. Tấm phía trước là việc của sự kiện, hạt đỏ là việc trễ hạn.";
      s.park(-cw - 14, W); s.cam = { t: [0, maxH * .36, maxD * .22], w: W + 2, h: maxH + maxD * .55 + 3, yaw: -.3, pitch: .44, pan: P * n, P: P, n: n, now: past.length };
      s.fact("Sự kiện sắp tới", up.length, "Ngày kết thúc từ hôm nay trở đi"); E.forEach(function(e, k){ s.fact(shorten(e.name, 40), e.reg + (e.target ? "/" + e.target : "") + " khách · " + task[k].length + " việc", "Đăng ký / mục tiêu của sự kiện; việc đang tính của sự kiện"); }); return s;
    }
    /* 3 · ĐÃ DIỄN RA */
    function sPast(){
      var L = past.filter(function(i){ return E[i].recent; }); if (!L.length) return null;
      var s = new Scene("past", "Đã diễn ra"), P = cw * GAP + 9, x0 = -(L.length - 1) / 2 * P, H = 4, open = L.filter(function(i){ return !E[i].closed; });
      L.forEach(function(k, q){ var e = E[k], x = x0 + q * P, h = s.stack(cust[k], x, 0, cw, cw, .12), th = e.target ? Math.ceil(e.target / (cw * cw)) * GAP : 0; s.slab(x, .11, 0, cw * GAP + 1.4, .02, cw * GAP + 1.4, RGB.plate, 1); if (e.target) s.frame(x, 0, cw * GAP + .2, th + .12, cw * GAP + .2, RGB.line, .09); H = Math.max(H, h, th);
        s.label(x, Math.max(h, th) + 1.5, 0, "<b>" + esc(shorten(e.name, 46)) + "</b><span>" + nf(e.reg) + (e.target ? "/" + nf(e.target) : "") + " đăng ký" + (e.act ? " · " + nf(e.act) + " tham dự" : "") + "</span>" + (e.fuT ? "<i>Đã liên hệ " + nf(e.fuD) + "/" + nf(e.fuT) + " khách</i>" : ""), e.closed ? "" : "crit", 10, "ev-" + e.id);
        s.fact(shorten(e.name, 40), e.reg + " đăng ký · " + (e.act || "chưa có số") + " tham dự" + (e.fuT ? " · " + e.fuD + "/" + e.fuT + " đã liên hệ" : ""), "Tham dự: số khách tham dự của sự kiện. Đã liên hệ: cộng số follow-up Sales nhập ở các việc của sự kiện"); });
      s.big = nf(L.length); s.unit = "sự kiện trong 90 ngày qua"; s.text = open.length ? open.length + " sự kiện chưa đóng: " + open.map(function(i){ return shorten(E[i].name, 40); }).slice(0, 3).join(", ") + (open.length > 3 ? "…" : "") + "." : "Tất cả đã đóng.";
      s.park(-cw - 14, Math.max(40, L.length * P)); s.cam = { t: [0, H * .45, 0], w: Math.max(26, L.length * P), h: H + 6, yaw: nar ? .12 : .28, pitch: .3, P: P, n: L.length, now: L.length - 1 }; s.fact("Sự kiện trong 90 ngày qua", L.length, "Ngày kết thúc trong 90 ngày trước hôm nay"); return s;
    }
    /* 4 · TUYỂN SINH: so với nhịp cần đạt */
    function sReg(){
      var L = up.filter(function(i){ return E[i].target; }); if (!L.length) return null;
      L.sort(function(a, b){ return (E[a].low === E[b].low ? 0 : E[a].low ? -1 : 1) || E[a].reg / E[a].target - E[b].reg / E[b].target; });
      var s = new Scene("reg", "Tuyển sinh"), P = cw * GAP + 4.6, gr = grid(L.length, P, 3, cw * GAP + 17), H = 4, low = L.filter(function(i){ return E[i].low; }), sr = 0, st = 0;
      L.forEach(function(k, q){ var e = E[k], g = gr.at(q), x = g[0], z = g[1], h = s.stack(cust[k], x, z, cw, cw, .12), th = e.target / (cw * cw) * GAP, ph = e.pace / (cw * cw) * GAP; sr += e.reg; st += e.target; H = Math.max(H, h, th);
        s.slab(x, .11, z, cw * GAP + 1.4, .02, cw * GAP + 1.4, RGB.plate, 1); s.frame(x, z, cw * GAP + .3, th + .12, cw * GAP + .3, RGB.line, .09);
        if (e.pace) s.slab(x, ph + .12, z, cw * GAP + 1.1, .1, cw * GAP + 1.1, e.low ? RGB.over : RGB.prog, .34);
        s.label(x, Math.max(h, th) + 1.4, z, "<b>" + esc(shorten(e.name, 46)) + "</b>" + (nar ? "<i>" + nf(e.reg) + "/" + nf(e.target) + (e.pace ? " · cần " + nf(e.pace) : "") + "</i>" : "<span>" + nf(e.reg) + "/" + nf(e.target) + " · " + esc(e.dday) + "</span>" + (e.pace ? "<i>hôm nay cần " + nf(e.pace) + "</i>" : "")), e.low ? "crit" : "", 50 - q, "ev-" + e.id + "/reg");
        s.fact(shorten(e.name, 40), e.reg + "/" + e.target + (e.pace ? " · cần " + e.pace : ""), "Nhịp cần đạt: mở tuyển sinh D−30, D−21 30%, D−14 50%, D−7 80%, D−3 100% mục tiêu" + (e.low ? ". Chậm vì dưới 90% nhịp" : "")); });
      if (low.length){ s.big = nf(low.length); s.unit = "sự kiện sắp tới tuyển sinh chậm"; } else { s.big = nf(sr) + "/" + nf(st); s.unit = "khách đã đăng ký"; }
      s.crit = !!low.length; s.text = "Khung dây là mục tiêu, tấm mờ là mức cần có hôm nay. " + (low.length ? "Tấm đỏ nằm trên cột vàng nghĩa là đang thiếu khách." : "Mọi sự kiện đều theo kịp nhịp.");
      s.park(-cw - 14 - gr.D / 2, Math.max(nar ? 24 : 40, gr.W)); s.cam = { t: [0, H * .46, 0], w: gr.W + (band ? 0 : 2), h: H + (band ? 5 : 7) + gr.D * .6, yaw: nar ? -.12 : -.24, pitch: gr.D ? .6 : .22, P: P, n: L.length, now: 0 }; s.fact("Sự kiện tuyển sinh chậm", low.length, "Có file đăng ký, số đăng ký dưới 90% nhịp cần đạt hôm nay"); return s;
    }
    /* 5 · NĂM CỔNG: đường hạt vàng chạy qua 5 cổng, mỗi sự kiện (khối việc) đứng trước cổng chưa qua */
    function sGate(){
      var L = E.map(function(e, i){ return i; }).filter(function(i){ return E[i].track; }); if (!L.length) return null;
      var s = new Scene("gate", "5 cổng kiểm soát"), Z = [[], [], [], [], [], []], stuck = L.filter(function(i){ return E[i].stuck; });
      L.forEach(function(k){ Z[E[k].stuck ? E[k].stuck.i : E[k].gate ? E[k].gate.i : 5].push(k); });
      var side = 4, cell = side * GAP + 2.4, rs = clamp(Math.ceil(Math.max.apply(null, Z.map(function(a){ return a.length; })) / 8), 1, 4), wide = Z.map(function(a){ return Math.max(1, Math.ceil(a.length / 2 / rs)) * cell + 3; }), total = wide.reduce(function(a, b){ return a + b; }, 0) - (Z[5].length ? 0 : wide[5]), x = -total / 2, gz = 7.5 + (rs - 1) * cell, H = 9 + (rs - 1) * 2, road = [], spot = function(q){ var c = Math.floor(q / 2 / rs), r = Math.floor(q / 2) % rs; return [x + 1.5 + cell * (c + .5), (q % 2 ? -1 : 1) * (4.4 + r * cell)]; };
      D.gates.forEach(function(g, i){ var w = wide[i];
        Z[i].forEach(function(k, q){ var sp = spot(q), bx = sp[0], bz = sp[1], h = s.stack(task[k], bx, bz, side, side, .12), e = E[k]; s.slab(bx, .11, bz, side * GAP + .8, .02, side * GAP + .8, e.stuck ? mix(RGB.over, BG, .45) : RGB.plate, 1);
          s.label(bx, h + 1.2, bz, "<b>" + esc(shorten(e.name, 40)) + "</b><span>" + (e.stuck ? "tắc từ " + esc(e.stuck.due) : e.gate ? "mốc " + esc(e.gate.due) : "") + "</span>", e.stuck ? "crit" : "", e.stuck ? 60 : 40, "ev-" + e.id); });
        x += w; var bad = Z[i].some(function(k){ return E[k].stuck; }), c = bad ? RGB.over : RGB.done;
        s.slab(x, H / 2, -gz, .55, H, .55, c, 1); s.slab(x, H / 2, gz, .55, H, .55, c, 1); s.slab(x, H, 0, .55, .7, gz * 2 + .55, c, 1);
        s.label(x, H + .9, -gz, "<b>" + g.k + "</b><span>" + esc(g.phase) + "</span>", "gate" + (bad ? " crit" : ""), 80); });
      Z[5].forEach(function(k, q){ var sp = spot(q), bx = sp[0], bz = sp[1], h = s.stack(task[k], bx, bz, side, side, .12); s.slab(bx, .11, bz, side * GAP + .8, .02, side * GAP + .8, RGB.plate, 1); s.label(bx, h + 1.2, bz, "<b>" + esc(shorten(E[k].name, 40)) + "</b><span>qua đủ 5 cổng</span>", "", 30, "ev-" + E[k].id); });
      for (var i = 0; i < N; i++) if (B[i].k === "c") road.push(i);
      var len = total + 8, rw = clamp(Math.ceil(road.length * GAP / len), 1, 5), per = Math.floor(len / GAP), fit = Math.min(road.length, rw * per), st = fit ? len / Math.ceil(fit / rw) : 1;
      road.slice(0, fit).forEach(function(i, n){ s.put(i, -len / 2 + (Math.floor(n / rw) + .5) * st, R, (n % rw - (rw - 1) / 2) * GAP); });
      s.crit = !!stuck.length; s.big = nf(stuck.length); s.unit = stuck.length ? "sự kiện đang tắc ở cổng" : "sự kiện bị tắc"; if (!stuck.length){ s.big = nf(L.length); s.unit = "sự kiện đi đúng quy trình"; }
      s.text = "Mỗi khối là việc của một sự kiện, đứng trước cổng chưa qua. Cổng đỏ: đã quá mốc mà còn thiếu điều kiện.";
      s.park(-gz - 16, total); s.cam = nar ? { t: [-total * .04, 1, 0], w: 32 + (rs - 1) * cell * 2, h: total * .55 + 10, yaw: -1.08, pitch: .56 } : band ? { t: [0, 2.6, 0], w: total + 4, h: H + 10, yaw: -.38, pitch: .4, P: total / 6, n: 6, now: 0 } : { t: [0, 2.6 - (rs - 1) * .6, 0], w: total + 4 + (rs - 1) * cell * 1.5, h: H + 9 + (rs - 1) * 7, yaw: -.42, pitch: .42 }; s.lift = L.length > 10 ? 1 : 4;
      s.fact("Sự kiện đang tắc", stuck.length, "Có cổng đã quá mốc mà chưa đủ điều kiện"); stuck.forEach(function(k){ s.fact(shorten(E[k].name, 40), E[k].stuck.k + " · mốc " + E[k].stuck.due, "Còn thiếu: " + E[k].stuck.miss.join("; ")); }); return s;
    }
    /* 6 · TRẠNG THÁI VIỆC */
    function piles(s, G, w, d, gap){ var P = w * GAP + gap, gr = grid(G.length, P, 3, d * GAP + 10), H = 3; G.forEach(function(g, q){ var c = gr.at(q), x = c[0], z = c[1], h = s.stack(g.L, x, z, w, d, .12); H = Math.max(H, h); s.slab(x, .11, z, w * GAP + .9, .02, d * GAP + .9, RGB.plate, 1); s.label(x, h + 1.3, z, g.h, g.c, g.pr == null ? 50 - q : g.pr, g.go); }); return { W: gr.W, H: H, D: gr.D, P: P }; }
    function sState(){
      if (!nTask) return null;
      var s = new Scene("state", "Trạng thái việc"), G = ST.map(function(x){ var L = []; task.forEach(function(a){ a.forEach(function(i){ if (B[i].t.st === x[0]) L.push(i); }); }); return { k: x[0], L: L, h: "<b class=\"n\">" + nf(L.length) + "</b><span>" + x[1] + "</span>", c: x[0] === "over" && L.length ? "crit" : "" }; });
      var m = Math.max.apply(null, G.map(function(g){ return g.L.length; })), w = clamp(Math.ceil(Math.sqrt(m / (o.band === 1 ? 4.6 : 9))), 3, 14), z = piles(s, G, w, w, 3);
      s.crit = !!cnt.over; s.big = nf(cnt.over ? cnt.over : cnt.done); s.unit = cnt.over ? "việc trễ hạn" : "việc đã xong"; s.text = nf(cnt.done) + "/" + nf(nTask) + " việc của " + nf(E.length) + " sự kiện đã xong (" + Math.round(cnt.done / nTask * 100) + "%)." + (cnt.wait ? " " + nf(cnt.wait) + " việc đang chờ duyệt." : "");
      s.park(-w - 14 - z.D / 2, Math.max(24, z.W)); s.cam = { t: [0, z.H * .42, 0], w: z.W + (band ? 5 : 2), h: z.H + (band ? 5 : 7) + z.D * .6, yaw: nar ? .12 : band ? .16 : .26, pitch: z.D ? .6 : .28, P: z.P, n: G.length, now: 0, col: 56 };
      ST.forEach(function(x){ s.fact(x[1], cnt[x[0]], x[0] === "over" ? "Quá hạn mà chưa xong (gồm cả việc đang chờ duyệt đã quá hạn), không tính Pending" : x[0] === "wait" ? "Đang chờ duyệt, còn trong hạn" : "Theo trạng thái của việc, chưa quá hạn hoặc đã xong"); }); return s;
    }
    /* 7 · AI ĐANG GIỮ VIỆC */
    function sWho(){
      var M = {}, s = new Scene("who", "Ai đang giữ việc"), n = 0; task.forEach(function(a){ a.forEach(function(i){ var t = B[i].t; if (t.st === "done") return; n++; var k = t.pic || ""; (M[k] = M[k] || []).push(i); }); });
      if (!n) return null;
      var over = function(L){ return L.filter(function(i){ return B[i].t.st === "over"; }).length; }, K = Object.keys(M).sort(function(a, b){ return M[b].length - M[a].length; }), top = K.slice(0, 9), m = M[top[0]].length, w = clamp(Math.ceil(Math.sqrt(m / (o.band === 1 ? 4.6 : 9))), 3, 12);
      var G = top.map(function(k){ var L = M[k].sort(byState(B)), v = over(L); return { L: L, h: "<b>" + esc(k || "Chưa giao") + "</b><span>" + nf(L.length) + " việc" + (v ? " · " + nf(v) + " trễ" : "") + "</span>", c: v ? "crit" : "", go: "" }; }), z = piles(s, G, w, w, 3.6);
      var f = top[0]; s.big = nf(n); s.unit = "việc chưa xong"; s.text = (f ? f + " đang giữ nhiều nhất: " + nf(M[f].length) + " việc" : nf(M[f].length) + " việc chưa giao cho ai") + "." + (cnt.over ? " Hạt đỏ trên đỉnh là việc trễ hạn." : "");
      s.park(-w - 14 - z.D / 2, Math.max(24, z.W)); s.cam = { t: [0, z.H * .42, 0], w: z.W + (band ? 0 : 2), h: z.H + (band ? 5 : 7) + z.D * .6, yaw: nar ? -.12 : -.26, pitch: z.D ? .6 : .28, P: z.P, n: top.length, now: 0 };
      s.fact("Việc chưa xong", n, "Mọi trạng thái trừ Xong và Bỏ qua"); K.forEach(function(k){ s.fact(k || "Chưa giao", M[k].length + " việc · " + over(M[k]) + " trễ", "Đếm theo người làm chính (PIC) của việc"); }); return s;
    }
    /* 8 · KẾT: các hạt xếp thành số ngày còn lại tới sự kiện gần nhất + việc cần chốt */
    function sEnd(){
      var nx = up[0]; if (nx == null) return null; var e = E[nx], s = new Scene("end", "Cần chốt hôm nay"), txt = e.dday, P = glyph(txt, Math.min(N, 1100));
      var ord = B.map(function(b, i){ return i; }).sort(function(a, b){ return B[a].s - B[b].s; }), H = P.h * GAP;
      P.p.forEach(function(q, n){ s.put(ord[n], q[0] * GAP, 1 + H / 2 + q[1] * GAP, 0); });
      s.big = ""; s.unit = shorten(e.name, 60); s.text = "Sự kiện gần nhất, ngày " + e.dates + ". Các hạt còn lại nằm trên sàn.";
      s.todo = E.filter(function(x){ return x.stuck; }).slice(0, 5).map(function(x){ return { id: x.id, n: shorten(x.name, 44), o: x.owner, t: x.stuck.k + ": " + x.stuck.miss.slice(0, 2).join("; ") + (x.stuck.miss.length > 2 ? " và " + (x.stuck.miss.length - 2) + " mục nữa" : "") }; });
      s.park(-5, P.w * GAP * 1.5); s.cam = { t: [0, H * .5 + .6, 0], w: P.w * GAP * 1.15, h: H + 5, yaw: -.22, pitch: .12, right: 1 };
      s.fact("Còn lại", txt, "Từ hôm nay tới ngày bắt đầu của sự kiện sắp tới gần nhất"); s.todo.forEach(function(x){ s.fact(x.n, x.t, "Điều kiện còn thiếu ở cổng đã quá mốc"); }); return s;
    }
    [sOpen, sYear, sPast, sReg, sGate, sState, sWho, sEnd].forEach(function(f){ if (!N) return; var s = f(); if (s && (!only || only.indexOf(s.key) >= 0)) out.push(s); });
    out.beads = B; out.nCust = nCust; out.nTask = nTask; out.cnt = cnt; return out;
  }
  /* chữ ⇒ toạ độ hạt */
  function glyph(txt, N){
    var c = document.createElement("canvas"), g = c.getContext("2d"), best = null;
    for (var h = 34; h >= 9; h--){ c.width = Math.ceil(h * .95 * txt.length + 8); c.height = h + 6; g.clearRect(0, 0, c.width, c.height); g.font = "800 " + Math.round(h * 1.3) + "px Aptos,'Segoe UI',system-ui,Arial,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, c.width / 2, c.height / 2 + 1);
      var d = g.getImageData(0, 0, c.width, c.height).data, p = [], x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (var y = 0; y < c.height; y++) for (var x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 120){ p.push([x, y]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      best = { p: p.map(function(q){ return [q[0] - (x0 + x1) / 2, (y0 + y1) / 2 - q[1]]; }), w: x1 - x0 + 1, h: y1 - y0 + 1 };
      if (p.length <= N) return best; }
    best.p = best.p.slice(0, N); return best;
  }

  /* ───────── MA TRẬN ───────── */
  function persp(f, a, n, z, ox, oy){ var t = 1 / Math.tan(f / 2), q = 1 / (n - z); return [t / a, 0, 0, 0, 0, t, 0, 0, ox || 0, oy || 0, (z + n) * q, -1, 0, 0, 2 * z * n * q, 0]; }
  function look(e, t){ var z = nrm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = nrm(cross([0, 1, 0], z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]; }
  var dot = function(a, b){ return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }, cross = function(a, b){ return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }, nrm = function(a){ var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  function mul(a, b){ var o = new Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
  var LIGHT = nrm([-.42, .86, .5]);

  /* ───────── SHADER ───────── */
  var PATH = "vec3 fly(vec3 a,vec3 b,vec2 s,float t,float d,out float k){k=clamp((t-s.y)/d,0.,1.);k=k<.5?4.*k*k*k:1.-pow(-2.*k+2.,3.)/2.;vec3 p=mix(a,b,k);float L=distance(a,b),w=sin(3.14159265*k),g=s.x*6.2831853;p.y+=w*min(L*.26,9.)*(.45+s.x);p.xz+=w*vec2(cos(g),sin(g))*min(L*.1,2.6)*s.x;return p;}";
  var VS_B = "#version 300 es\nprecision highp float;layout(location=0)in vec3 A;layout(location=1)in vec3 Bp;layout(location=2)in vec4 CA;layout(location=3)in vec4 CB;layout(location=4)in vec2 S;uniform mat4 V,P;uniform float T,D,H,hi;out vec3 c;out float fog;flat out float on;" + PATH +
    "void main(){float k;vec3 p=fly(A,Bp,S,T,D,k);vec4 v=V*vec4(p,1.);gl_Position=P*v;float r=mix(CA.a,CB.a,k)*.5;on=float(gl_VertexID)==hi?1.:0.;r*=1.+on*.35;gl_PointSize=max(1.,H*P[1][1]*r/gl_Position.w);c=mix(CA.rgb,CB.rgb,k);fog=-v.z;}";
  var FS_B = "#version 300 es\nprecision highp float;in vec3 c;in float fog;flat in float on;uniform vec3 L,U,bg;uniform vec2 F;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;float r=dot(q,q);float e=fwidth(r);float a=1.-smoothstep(1.-e*1.5,1.,r);if(a<=.02)discard;vec3 n=vec3(q,sqrt(max(0.,1.-r)));float d=smoothstep(-.55,1.,dot(n,L)),u=dot(n,U)*.5+.5;vec3 k=c*(.60+.50*d)*(.80+.22*u);k=mix(k,k*k*1.12+k*.12,.35*(1.-d));k+=vec3(.93,.97,1.)*(.05*u*u+.13*pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),14.));k=mix(k,vec3(1.),on*.28);k=mix(k,bg,smoothstep(F.x,F.y,fog));o=vec4(k,a);}";
  var VS_S = "#version 300 es\nprecision highp float;layout(location=0)in vec3 A;layout(location=1)in vec3 Bp;layout(location=2)in vec4 CA;layout(location=3)in vec4 CB;layout(location=4)in vec2 S;uniform mat4 V,P;uniform float T,D;uniform vec3 W;out vec2 q;out float a;out float fog;" + PATH +
    "void main(){float k;vec3 p=fly(A,Bp,S,T,D,k);float y=max(p.y-.5,0.);float r=mix(CA.a,CB.a,k)*(.74+min(y,24.)*.05);q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 g=vec3(p.x-W.x/W.y*min(y,24.)*.55+q.x*r,.13,p.z-W.z/W.y*min(y,24.)*.55+q.y*r);a=.62*exp(-y*.075);vec4 v=V*vec4(g,1.);fog=-v.z;gl_Position=P*v;}";
  var FS_S = "#version 300 es\nprecision highp float;in vec2 q;in float a;in float fog;uniform vec2 F;out vec4 o;void main(){float r=length(q);o=vec4(a*(1.-smoothstep(.1,1.,r))*(1.-smoothstep(F.x,F.y,fog)));}";
  var VS_F = "#version 300 es\nout vec2 t;void main(){t=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(t*2.-1.,0.,1.);}";
  var FS_F = "#version 300 es\nprecision highp float;in vec2 t;uniform sampler2D M;uniform vec2 C;uniform float asp,vg;out vec4 o;void main(){float m=texture(M,t).r;vec2 d=(t-C)*vec2(asp,1.35);float v=vg*smoothstep(.35,1.25,length(d)),z=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;o=vec4(mix(vec3(1.),vec3(.50,.60,.70),m)*mix(vec3(1.),vec3(.93,.95,.965),v)+z*.009,1.);}";
  var VS_C = "#version 300 es\nprecision highp float;layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in vec3 C;layout(location=3)in vec3 Z;layout(location=4)in vec4 K;uniform mat4 V,P;uniform float G;out vec3 nn;out vec4 k;out float fog;void main(){vec3 p=C+v*Z;float t=C.y+Z.y*.5;float g=t<.3?1.:G;p.y*=g;vec4 w=V*vec4(p,1.);fog=-w.z;gl_Position=P*w;nn=n;k=K;}";
  var FS_C = "#version 300 es\nprecision highp float;in vec3 nn;in vec4 k;in float fog;uniform vec3 W,bg;uniform vec2 F;uniform float G;out vec4 o;void main(){float d=dot(nn,W)*.5+.5;vec3 c=k.rgb*(.62+.44*d);c=mix(c,bg,smoothstep(F.x,F.y,fog));o=vec4(c,k.a*G);}";

  function ok(){ try { var c = document.createElement("canvas"); return !!(window.WebGL2RenderingContext && c.getContext("webgl2")); } catch(e){ return false; } }

  /* ───────── BỘ DỰNG ───────── */
  function mount(host, D, opt){
    opt = opt || {};
    var cv = document.createElement("canvas"), lay = document.createElement("div"), tip = document.createElement("div");
    cv.className = "sb-cv"; lay.className = "sb-lay"; tip.className = "sb-tip"; tip.hidden = true; host.appendChild(cv); host.appendChild(lay); host.appendChild(tip); host.classList.add("sb-host");
    cv.setAttribute("role", "img");
    var gl = cv.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: !!opt.keep }); if (!gl) return null;
    function prog(v, f){ var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function(x){ var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); var u = {}; for (var i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++){ var a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p: p, u: u }; }
    var pB = prog(VS_B, FS_B), pS = prog(VS_S, FS_S), pC = prog(VS_C, FS_C), pF = prog(VS_F, FS_F), fb = gl.createFramebuffer(), tx = gl.createTexture(), vF = gl.createVertexArray();
    var SC, B, N, bufA = gl.createBuffer(), bufB = gl.createBuffer(), bufCA = gl.createBuffer(), bufCB = gl.createBuffer(), bufS = gl.createBuffer(), vB = gl.createVertexArray(), vS = gl.createVertexArray(), vC = gl.createVertexArray(), bufI = gl.createBuffer();
    function attr(loc, buf, size, div, stride, off){ gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride || 0, off || 0); gl.vertexAttribDivisor(loc, div); }
    [[vB, 0], [vS, 1]].forEach(function(x){ gl.bindVertexArray(x[0]); attr(0, bufA, 3, x[1]); attr(1, bufB, 3, x[1]); attr(2, bufCA, 4, x[1]); attr(3, bufCB, 4, x[1]); attr(4, bufS, 2, x[1]); });
    (function(){ var v = []; [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(function(n){ var a = Math.abs(n[0]) ? [0, 1, 0] : [1, 0, 0], b = cross(n, a), q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]; q.forEach(function(k){ for (var i = 0; i < 3; i++) v.push((n[i] + a[i] * k[0] + b[i] * k[1]) * .5); v.push(n[0], n[1], n[2]); }); });
      var b = gl.createBuffer(); gl.bindVertexArray(vC); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); attr(0, b, 3, 0, 24, 0); attr(1, b, 3, 0, 24, 12); attr(2, bufI, 3, 1, 40, 0); attr(3, bufI, 3, 1, 40, 12); attr(4, bufI, 4, 1, 40, 24); gl.bindVertexArray(null); })();

    var st = { i: -1, t: 0, A: null, Bp: null, CA: null, CB: null, S: null, cam: null, usr: { x: 0, y: 0, p: 0, yy: 0, pp: 0 }, hi: -1, raf: 0, last: 0, w: 0, h: 0, dead: false, vis: true, dpr: 1, slow: 0, sec: 0 }, DUR = 1.45, SPREAD = .8, live = opt.live !== false && !RM.matches;
    function narrow(){ return host.clientWidth > 0 && host.clientWidth < (opt.nar || 640) && host.clientHeight > host.clientWidth * .7; }
    function bandOf(){ return opt.band ? (host.clientWidth && host.clientWidth < 700 ? 2 : 1) : 0; }
    function load(data){ D = data; st.nar = narrow(); st.band = bandOf(); SC = scenes(D, { only: opt.only, narrow: st.nar, band: st.band }); B = SC.beads; N = B.length; st.S = new Float32Array(N * 2); st.i = -1; }
    /* vị trí hạt i tại thời điểm hiện tại — CÙNG công thức với PATH trong shader */
    function at(i, out){ var A = st.A, Q = st.Bp, s = st.S[i * 2], k = clamp((st.t - st.S[i * 2 + 1]) / DUR, 0, 1); k = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; var a = i * 3, dx = Q[a] - A[a], dy = Q[a + 1] - A[a + 1], dz = Q[a + 2] - A[a + 2], L = Math.sqrt(dx * dx + dy * dy + dz * dz), w = Math.sin(Math.PI * k), g = s * 2 * Math.PI, m = Math.min(L * .1, 2.6) * s * w;
      out[0] = A[a] + dx * k + Math.cos(g) * m; out[1] = A[a + 1] + dy * k + w * Math.min(L * .26, 9) * (.45 + s); out[2] = A[a + 2] + dz * k + Math.sin(g) * m; out[3] = k; return out; }
    function up(buf, arr){ gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW); }
    function go(i, how){
      if (!SC.length) return; i = clamp(i, 0, SC.length - 1); if (i === st.i && how !== "force") return;
      var s = SC[i], old = st.old, still = how === "live", first = !old && (!st.A || st.A.length !== N * 3), A = new Float32Array(N * 3), CA = new Float32Array(N * 4), q = [0, 0, 0, 0], n;
      if (first){ var one = how === "seed"; for (n = 0; n < N; n++){ if (one){ A[n * 3] = 0; A[n * 3 + 1] = .5; A[n * 3 + 2] = 0; } else { A[n * 3] = s.pos[n * 3] * 1.02; A[n * 3 + 1] = s.pos[n * 3 + 1] + 14 + B[n].s * 16; A[n * 3 + 2] = s.pos[n * 3 + 2]; } for (var c = 0; c < 4; c++) CA[n * 4 + c] = s.col[n * 4 + c]; if (one) CA[n * 4 + 3] = n ? 0 : 1.6; else CA[n * 4 + 3] = 0; } }
      else if (old) for (n = 0; n < N; n++){ var o = old[B[n].id]; if (!o) o = [s.pos[n * 3], s.pos[n * 3 + 1] + 12 + B[n].s * 8, s.pos[n * 3 + 2], s.col[n * 4], s.col[n * 4 + 1], s.col[n * 4 + 2], 0]; for (c = 0; c < 3; c++) A[n * 3 + c] = o[c]; for (c = 0; c < 4; c++) CA[n * 4 + c] = o[3 + c]; }
      else for (n = 0; n < N; n++){ at(n, q); A[n * 3] = q[0]; A[n * 3 + 1] = q[1]; A[n * 3 + 2] = q[2]; for (c = 0; c < 4; c++) CA[n * 4 + c] = st.CA[n * 4 + c] + (st.CB[n * 4 + c] - st.CA[n * 4 + c]) * q[3]; }
      var x0 = 1e9, x1 = -1e9; for (n = 0; n < N; n++){ var x = s.pos[n * 3]; if (x < x0) x0 = x; if (x > x1) x1 = x; }
      for (n = 0; n < N; n++){ st.S[n * 2] = B[n].s; st.S[n * 2 + 1] = SPREAD * (.6 * (s.pos[n * 3] - x0) / (x1 - x0 || 1) + .4 * B[n].s) + (how === "seed" ? .9 : 0); }
      st.A = A; st.Bp = s.pos; st.CA = CA; st.CB = s.col; st.t = RM.matches || how === "cut" ? 99 : 0; st.i = i; if (!still) st.sec = 0; st.hi = -1; st.old = null; st.still = still; tip.hidden = true; lay.classList.toggle("still", still);
      up(bufA, A); up(bufB, s.pos); up(bufCA, CA); up(bufCB, s.col); up(bufS, st.S);
      var rk = function(b){ return b[9] < 1 ? 2 : b[1] + b[4] / 2 < .3 ? 0 : 1; }, bx = s.box.slice().sort(function(a, b){ return rk(a) - rk(b); }); st.nb = bx.length; st.nl = bx.filter(function(b){ return !rk(b); }).length; st.no = bx.filter(function(b){ return rk(b) < 2; }).length; up(bufI, new Float32Array([].concat.apply([], bx)));
      lay.innerHTML = ""; st.lab = s.lab.map(function(l){ var d = document.createElement(l.go && opt.onOpen ? "a" : "div"); d.className = "sb-l " + l.c; d.innerHTML = l.h; if (l.go && opt.onOpen){ d.href = "#" + l.go; d.addEventListener("click", function(ev){ ev.preventDefault(); opt.onOpen(l.go); }); } lay.appendChild(d); return { d: d, l: l, w: 0, h: 0, on: false }; });
      st.meas = 0; cv.setAttribute("aria-label", (s.title || s.kick) + ". " + s.big + " " + s.unit + ". " + s.text);
      if (size() && (!st.cam || how === "cut" || RM.matches)) st.cam = want(0); if (!still) st.usr.x = st.usr.y = st.usr.p = 0;
      if (opt.onScene) opt.onScene(s, i, SC.length, still); wake();
    }
    /* máy quay mong muốn của cảnh, tự lùi cho vừa khung */
    function want(sec){
      var s = SC[st.i], c = s.cam, a = st.w / Math.max(1, st.h), f = Math.tan(FOV / 2), pad = opt.pad ? opt.pad(s, st.w, st.h) : { x: 0, y: 0, w: 1, h: 1 }, w = c.w, tx = c.t[0], z = live ? sec : 0;
      var far = opt.far || 105; var cap = opt.col ? Math.max(2, Math.floor(st.w * pad.w / (c.col || opt.col))) : c.n <= 6 ? 1e9 : Math.max(3, Math.floor(far * f * 2 * a * pad.w / c.P)); st.pan = 0; if (c.P && c.n > cap){ var seen = cap; w = seen * c.P; st.pan = (c.n - seen) / 2 * c.P + c.P * .5; st.ppu = w / st.w; var x = function(k){ return (-(c.n - 1) / 2 + clamp(k, (seen - 1) / 2, c.n - 1 - (seen - 1) / 2)) * c.P; }; tx = x(c.now + seen / 2 - 1.2) + (live && opt.pan ? (x(c.n) - x(c.now + seen / 2 - 1.2)) * (1 - Math.cos(clamp(z / 9, 0, 1) * Math.PI)) / 2 : 0); tx = clamp(tx + st.usr.x, -st.pan, st.pan); }
      var dist = Math.max(w / 2 / (f * a * pad.w), c.h / 2 / (f * pad.h)) * 1.06 + (c.h * .15);
      return { x: tx, y: c.t[1], z: c.t[2], d: dist, yaw: c.yaw + (live && opt.drift ? (c.spin ? z * c.spin : Math.sin(z * .16) * .1) : 0), pit: c.pitch, ox: pad.x, oy: pad.y };
    }
    function size(){ var w = host.clientWidth, h = host.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2) * st.dpr; if (!w || !h) return false; if (st.w !== w || st.h !== h || cv.width !== Math.round(w * d)){ st.w = w; st.h = h; cv.width = Math.round(w * d); cv.height = Math.round(h * d); st.meas = 0; if (st.cam && !opt.live) st.cam = want(st.sec); } return true; }
    var M = {};
    function draw(){
      var c = st.cam, y = c.yaw + st.usr.yy, p = clamp(c.pit + st.usr.pp, .05, 1.35), t = [c.x, c.y, c.z], e = [t[0] + Math.sin(y) * Math.cos(p) * c.d, t[1] + Math.sin(p) * c.d, t[2] + Math.cos(y) * Math.cos(p) * c.d];
      M.V = look(e, t); M.P = persp(FOV, st.w / st.h, 1, c.d * 5 + 200, c.ox, c.oy); M.VP = mul(M.P, M.V); M.e = e;
      var V = M.V, Lv = [V[0] * LIGHT[0] + V[4] * LIGHT[1] + V[8] * LIGHT[2], V[1] * LIGHT[0] + V[5] * LIGHT[1] + V[9] * LIGHT[2], V[2] * LIGHT[0] + V[6] * LIGHT[1] + V[10] * LIGHT[2]], Uv = [V[4], V[5], V[6]], F = [c.d * 1.15 + 10, c.d * 2.1 + 40];
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(BG[0], BG[1], BG[2], 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      /* bóng: vẽ mặt nạ nửa cỡ (lấy giá trị lớn nhất, không cộng dồn), nhân lên sàn + đế thấp, rồi mới vẽ vật cao */
      var mw = Math.max(1, cv.width >> 1), mh = Math.max(1, cv.height >> 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx);
      if (st.mw !== mw || st.mh !== mh){ st.mw = mw; st.mh = mh; gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, mw, mh, 0, gl.RED, gl.UNSIGNED_BYTE, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function(x){ gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); }); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0); gl.viewport(0, 0, mw, mh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(pS.p); gl.uniformMatrix4fv(pS.u.V, false, M.V); gl.uniformMatrix4fv(pS.u.P, false, M.P); gl.uniform1f(pS.u.T, st.t); gl.uniform1f(pS.u.D, DUR); gl.uniform3fv(pS.u.W, LIGHT); gl.uniform2fv(pS.u.F, F); gl.bindVertexArray(vS); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.blendEquation(gl.FUNC_ADD); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      var g = st.still ? 1 : clamp((st.t - .15) / .9, 0, 1); g = 1 - Math.pow(1 - g, 3);
      function boxes(from, n){ if (!n) return; gl.useProgram(pC.p); gl.uniformMatrix4fv(pC.u.V, false, M.V); gl.uniformMatrix4fv(pC.u.P, false, M.P); gl.uniform1f(pC.u.G, g); gl.uniform3fv(pC.u.W, LIGHT); gl.uniform3fv(pC.u.bg, BG); gl.uniform2fv(pC.u.F, F); gl.bindVertexArray(vC); gl.bindBuffer(gl.ARRAY_BUFFER, bufI); [[2, 3, 0], [3, 3, 12], [4, 4, 24]].forEach(function(a){ gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 40, from * 40 + a[2]); }); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, n); }
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); boxes(0, st.nl);
      gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ZERO, gl.SRC_COLOR); gl.useProgram(pF.p); gl.uniform1i(pF.u.M, 0); gl.uniform2f(pF.u.C, .5 - c.ox * .5, .42 - c.oy * .5); gl.uniform1f(pF.u.asp, st.w / st.h); gl.uniform1f(pF.u.vg, opt.band && st.w < 700 ? 0 : 1); gl.bindVertexArray(vF); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); boxes(st.nl, st.no - st.nl);
      gl.disable(gl.BLEND); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.useProgram(pB.p); gl.uniformMatrix4fv(pB.u.V, false, M.V); gl.uniformMatrix4fv(pB.u.P, false, M.P); gl.uniform1f(pB.u.T, st.t); gl.uniform1f(pB.u.D, DUR); gl.uniform1f(pB.u.H, cv.height); gl.uniform1f(pB.u.hi, st.hi); gl.uniform3fv(pB.u.L, Lv); gl.uniform3fv(pB.u.U, Uv); gl.uniform3fv(pB.u.bg, BG); gl.uniform2fv(pB.u.F, F); gl.bindVertexArray(vB); gl.drawArrays(gl.POINTS, 0, N); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      gl.enable(gl.BLEND); gl.depthMask(false); boxes(st.no, st.nb - st.no); gl.depthMask(true); gl.bindVertexArray(null);
    }
    function proj(p){ var m = M.VP, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * .5 + .5) * st.w, (.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * .5) * st.h, w]; }
    /* nhãn: ưu tiên cao xếp trước, đè nhau thì ẩn nhãn ưu tiên thấp (rê chuột / bấm hạt vẫn xem được) */
    function labels(){
      if (!st.lab) return; if (!st.meas){ st.lab.forEach(function(l){ l.w = l.d.offsetWidth; l.h = l.d.offsetHeight; }); st.meas = 1; }
      var show = st.still || st.t > 1.1, lift = SC[st.i].lift || 4, taken = [], block = opt.block ? opt.block() : [];
      st.lab.slice().sort(function(a, b){ return b.l.pr - a.l.pr; }).forEach(function(l){ var q = proj(l.l.p), now = /now/.test(l.l.c), x = q[0] - l.w / 2, y = now ? q[1] : q[1] - l.h, r, hit, tries = 0;
        do { r = [x - 3, y - 2, x + l.w + 3, y + l.h + 2]; hit = taken.concat(block).filter(function(t){ return r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1]; })[0]; if (hit && !now && tries < lift - 1) y = hit[1] - l.h - 3; } while (hit && !now && ++tries < lift);
        var vis = show && !hit && r[0] > 0 && r[2] < st.w && r[1] > (opt.top || 0) && r[3] < st.h; if (vis) taken.push(r);
        l.d.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; if (vis !== l.on){ l.on = vis; l.d.classList.toggle("on", vis); }
        var lift = Math.max(0, q[1] - l.h - y); l.d.style.setProperty("--ln", (vis && !now ? lift : 0).toFixed(0) + "px"); });
    }
    function frame(now){
      st.raf = 0; if (st.dead) return; if (!st.vis || document.hidden){ st.last = 0; return; }
      var dt = st.last ? Math.min(.05, (now - st.last) / 1000) : .016; if (st.last && now - st.last > 34) st.slow++; else st.slow = Math.max(0, st.slow - 1); st.last = now;
      if (st.slow > 40 && st.dpr > .55 && !opt.manual){ st.dpr *= .8; st.slow = 0; }
      step(dt); if (busy()) wake(); else st.last = 0;
    }
    function busy(){ if (opt.drift && live) return true; var c = st.cam, w = want(st.sec); return st.t < DUR + SPREAD + 1 || Math.abs(c.d - w.d) > .02 || Math.abs(c.x - w.x) > .02 || Math.abs(c.yaw - w.yaw) > .001 || Math.abs(st.usr.y - st.usr.yy) + Math.abs(st.usr.p - st.usr.pp) > .001; }
    function step(dt){ if (!size() || st.i < 0) return; if (!st.cam) st.cam = want(0); st.t += dt; st.sec += dt; var w = want(st.sec), k = RM.matches ? 1 : 1 - Math.exp(-dt * 2.7), c = st.cam; ["x", "y", "z", "d", "yaw", "pit", "ox", "oy"].forEach(function(a){ c[a] += (w[a] - c[a]) * k; }); var u = 1 - Math.exp(-dt * 9); st.usr.yy += (st.usr.y - st.usr.yy) * u; st.usr.pp += (st.usr.p - st.usr.pp) * u; draw(); labels(); }
    function wake(){ if (!st.raf && !st.dead && !opt.manual) st.raf = requestAnimationFrame(frame); }

    /* chuột / chạm: kéo để xoay, rê để xem hạt, bấm để mở */
    var dr = null, q4 = [0, 0, 0, 0];
    function pick(mx, my){ var best = -1, bd = 1e9; for (var i = 0; i < N; i++){ at(i, q4); var q = proj(q4), r = Math.max(5, st.h * M.P[5] * .5 * SC[st.i].col[i * 4 + 3] / q[2] * .5), d = Math.hypot(q[0] - mx, q[1] - my); if (d < r * 1.15){ var sc = q[2] + d / r; if (sc < bd){ bd = sc; best = i; } } } return best; }
    function goOf(i){ var b = B[i]; return b.k === "t" ? "t-" + b.t.id : "ev-" + D.events[b.e].id + "/reg"; }
    function setTip(i, x, y, link){ if (st.hi === i && !link) { place(x, y); return; } st.hi = i; wake(); if (i < 0){ tip.hidden = true; cv.style.cursor = "grab"; return; } var b = B[i], e = D.events[b.e]; tip.innerHTML = (b.k === "t" ? "<b>" + esc(b.t.title) + "</b><span>" + esc(shorten(e.name, 40)) + "</span><span>" + esc((ST.filter(function(s){ return s[0] === b.t.st; })[0] || [0, ""])[1]) + " · " + esc(b.t.pic || "chưa giao") + (b.t.due ? " · hạn " + esc(b.t.due) : "") + "</span>" : "<b>1 khách đăng ký</b><span>" + esc(shorten(e.name, 40)) + "</span><span>" + nf(e.reg) + (e.target ? "/" + nf(e.target) : "") + " đăng ký</span>") + (link && opt.onOpen ? "<button type=\"button\">" + (b.k === "t" ? "Mở việc" : "Mở tuyển sinh") + "</button>" : ""); tip.hidden = false; tip.classList.toggle("tap", !!link); var bt = tip.querySelector("button"); if (bt) bt.onclick = function(){ opt.onOpen(goOf(i)); }; cv.style.cursor = opt.onOpen ? "pointer" : "grab"; place(x, y); }
    function place(x, y){ if (tip.hidden) return; var w = tip.offsetWidth, h = tip.offsetHeight; tip.style.transform = "translate(" + clamp(x + 14, 6, Math.max(6, st.w - w - 6)) + "px," + clamp(y - h - 10, 6, Math.max(6, st.h - h - 6)) + "px)"; }
    var loc = function(ev){ var r = cv.getBoundingClientRect(); return [(ev.clientX - r.left), (ev.clientY - r.top)]; };
    cv.addEventListener("pointerdown", function(ev){ if (ev.button) return; dr = { x: ev.clientX, y: ev.clientY, ux: st.usr.x, uy: st.usr.y, up: st.usr.p, m: 0 }; if (ev.pointerType === "mouse") try { cv.setPointerCapture(ev.pointerId); } catch(e){} });
    cv.addEventListener("pointermove", function(ev){ var p = loc(ev); if (dr){ var dx = ev.clientX - dr.x, dy = ev.clientY - dr.y; dr.m = Math.max(dr.m, Math.abs(dx) + Math.abs(dy)); if (dr.m > 5){ if (st.pan) st.usr.x = clamp(dr.ux - dx * st.ppu * 1.15, -2 * st.pan, 2 * st.pan); else st.usr.y = dr.uy - dx * .006; if (ev.pointerType === "mouse" || opt.live) st.usr.p = clamp(dr.up + dy * .004, -.5, .8); tip.hidden = true; st.hi = -1; cv.style.cursor = "grabbing"; wake(); } return; } if (ev.pointerType === "mouse" && M.VP && st.t > DUR + SPREAD) setTip(pick(p[0], p[1]), p[0], p[1]); });
    cv.addEventListener("pointerup", function(ev){ var d = dr, p = loc(ev); dr = null; cv.style.cursor = "grab"; if (!d || d.m > 5 || !M.VP) return; var i = pick(p[0], p[1]); if (i < 0){ setTip(-1); if (opt.onTap) opt.onTap(p[0] / st.w); return; } if (ev.pointerType === "mouse" && opt.onOpen) opt.onOpen(goOf(i)); else setTip(i, p[0], p[1], true); });
    cv.addEventListener("pointercancel", function(){ dr = null; }); cv.addEventListener("pointerleave", function(ev){ if (ev.pointerType === "mouse" && !dr) setTip(-1); });
    cv.addEventListener("webglcontextlost", function(ev){ ev.preventDefault(); if (st.dead) return; st.dead = true; host.classList.add("sb-lost"); if (opt.onLost) opt.onLost(); });
    var ro = window.ResizeObserver ? new ResizeObserver(function(){ if (host.clientWidth && (narrow() !== st.nar || bandOf() !== st.band) && st.i >= 0) out.update(D); wake(); }) : null; if (ro) ro.observe(host);
    var io = window.IntersectionObserver ? new IntersectionObserver(function(es){ st.vis = es[es.length - 1].isIntersecting; if (st.vis) wake(); }) : null; if (io) io.observe(host);
    var onVis = function(){ if (!document.hidden) wake(); }; document.addEventListener("visibilitychange", onVis);
    var out = {
      go: go, key: function(k, how){ for (var i = 0; i < SC.length; i++) if (SC[i].key === k){ go(i, how); return true; } return false; }, get i(){ return st.i; }, get scenes(){ return SC; }, get beads(){ return N; }, step: step, wake: wake, st: st,
      /* số liệu mới: hạt cũ giữ chỗ đang đứng (nhận theo mã), chỉ hạt đổi mới bay, hạt mới rơi từ trên xuống; giữ nguyên góc đang xem */
      update: function(data){ var k = SC[st.i] && SC[st.i].key, old = null, q = [0, 0, 0, 0], n, c, o; if (st.A && st.i >= 0){ old = {}; for (n = 0; n < N; n++){ at(n, q); o = [q[0], q[1], q[2]]; for (c = 0; c < 4; c++) o.push(st.CA[n * 4 + c] + (st.CB[n * 4 + c] - st.CA[n * 4 + c]) * q[3]); old[B[n].id] = o; } }
        load(data); st.old = old; if (!k || !this.key(k, "live")) go(0, "live"); },
      destroy: function(){ st.dead = true; cancelAnimationFrame(st.raf); if (ro) ro.disconnect(); if (io) io.disconnect(); document.removeEventListener("visibilitychange", onVis); var x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); host.innerHTML = ""; }
    };
    load(D); return out;
  }

  /* ───────── TRÌNH CHIẾU ───────── */
  var cur = null, AUTO = 11;
  function show(D, o){
    o = o || {}; if (cur) cur.close();
    var el = document.createElement("div"); el.className = "sb3"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Trình chiếu 3D"); el.tabIndex = -1;
    el.innerHTML = '<div class="sb3-st"></div><div class="sb3-h" aria-live="polite"></div><div class="sb3-r"></div><aside class="sb3-src" hidden></aside>' +
      '<footer class="sb3-f"><button type="button" class="sb3-b" data-k="prev" aria-label="Cảnh trước"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><nav class="sb3-n" aria-label="Các cảnh"></nav><button type="button" class="sb3-b" data-k="next" aria-label="Cảnh sau"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>' +
      '<span class="sb3-sp"></span><button type="button" class="sb3-t" data-k="auto" aria-pressed="false">Tự chạy<kbd>A</kbd></button><button type="button" class="sb3-t" data-k="src" aria-pressed="false">Nguồn số<kbd>D</kbd></button><button type="button" class="sb3-t sb3-fs" data-k="full">Toàn màn hình<kbd>F</kbd></button></footer><button type="button" class="sb3-x" data-k="close" aria-label="Đóng trình chiếu"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    document.body.appendChild(el); document.documentElement.classList.add("sb3-on");
    var $ = function(q){ return el.querySelector(q); }, hd = $(".sb3-h"), rt = $(".sb3-r"), nav = $(".sb3-n"), src = $(".sb3-src"), auto = false, aT = 0, aR = 0, back = document.activeElement, sc = null, note = "";
    var api = mount($(".sb3-st"), D, { live: true, drift: true, pan: true, manual: o.manual, keep: o.manual, far: 120, onOpen: null,
      pad: function(s, w, h){ var m = w < 760; if (h <= 460 && w > h) return s.cam.right ? { x: -.08, y: .16, w: .32, h: .56 } : { x: -.28, y: .1, w: .68, h: .66 }; return m && s.cam.right && s.todo && s.todo.length && h > w ? { x: 0, y: -.3, w: .92, h: .3 } : m ? { x: 0, y: h > w ? .12 : .16, w: .96, h: h > w ? .66 : .62 } : s.cam.right ? { x: s.todo && s.todo.length ? .3 : 0, y: .1, w: s.todo && s.todo.length ? .62 : .9, h: .66 } : { x: 0, y: .2, w: .93, h: .66 }; },
      block: function(){ var a = [], r = hd.getBoundingClientRect(); a.push([r.left, 0, r.right, r.bottom + 4]); a.push([0, el.clientHeight - 64, el.clientWidth, el.clientHeight]); return a; },
      onTap: function(x){ if (x < .3) go(-1); else go(1); }, onLost: function(){ close(); if (o.onFail) o.onFail(); },
      onScene: function(s, i, n, still){ sc = s; if (still) navs(); else note = "";
        hd.innerHTML = '<p class="k">' + esc(s.kick) + '<span class="at" aria-live="off"></span></p>' + (s.big ? '<p class="g' + (s.crit ? " crit" : "") + '"><b>' + esc(s.big) + "</b><span>" + esc(s.unit) + "</span></p>" : '<p class="g"><strong>' + esc(s.unit) + "</strong></p>") + '<p class="x">' + esc(s.text) + "</p>";
        rt.innerHTML = s.todo && s.todo.length ? "<h3>Cần chốt trong buổi họp</h3><ol>" + s.todo.map(function(t){ return "<li><b>" + esc(t.n) + "</b><span>" + esc(t.t) + "</span>" + (t.o ? "<small>Owner " + esc(t.o) + "</small>" : "") + "</li>"; }).join("") + "</ol>" : ""; rt.hidden = !rt.innerHTML;
        [].forEach.call(nav.children, function(b, k){ b.setAttribute("aria-current", k === i ? "step" : "false"); b.classList.toggle("was", k < i); }); var on = nav.children[i]; if (on && nav.scrollWidth > nav.clientWidth) nav.scrollLeft += on.getBoundingClientRect().left - nav.getBoundingClientRect().left - 60;
        $('[data-k="prev"]').disabled = i === 0; $('[data-k="next"]').disabled = i === n - 1; facts(); stamp(); if (still) return; aT = 0; hd.classList.remove("in"); void hd.offsetWidth; hd.classList.add("in"); rt.classList.remove("in"); void rt.offsetWidth; rt.classList.add("in"); } });
    if (!api){ el.remove(); document.documentElement.classList.remove("sb3-on"); if (o.onFail) o.onFail(); return null; }
    navs();
    function navs(){ nav.innerHTML = api.scenes.map(function(s, i){ return '<button type="button" data-i="' + i + '"><i></i><span>' + esc(s.kick) + "</span></button>"; }).join(""); }
    /* giờ của số liệu, và vừa đổi những gì */
    function stamp(){ var x = hd.querySelector(".at"); if (x){ x.textContent = (note ? "Vừa cập nhật " : "Số liệu lúc ") + String(D.at).split(" ")[0] + (note ? ": " + note : ""); x.classList.toggle("new", !!note); } }
    function facts(){ src.innerHTML = "<h3>Nguồn của các con số</h3><p>Dữ liệu của app lúc " + esc(D.at) + ". Hạt trên hình: " + nf(api ? api.scenes.nCust : 0) + " khách, " + nf(api ? api.scenes.nTask : 0) + " việc.</p><dl>" + sc.facts.map(function(f){ return "<div><dt>" + esc(f[0]) + "<b>" + esc(f[1]) + "</b></dt><dd>" + esc(f[2]) + "</dd></div>"; }).join("") + "</dl>"; }
    function go(d){ var i = api.i + d; if (i >= 0 && i < api.scenes.length) api.go(i); }
    function setAuto(v){ auto = v; aT = 0; $('[data-k="auto"]').setAttribute("aria-pressed", String(v)); el.classList.toggle("auto", v); clearInterval(aR); if (v){ if (api.i === api.scenes.length - 1) api.go(0); aR = setInterval(function(){ if (document.hidden) return; aT += .1; var b = nav.children[api.i]; if (b) b.style.setProperty("--p", Math.min(1, aT / AUTO)); if (aT >= AUTO){ if (api.i < api.scenes.length - 1) api.go(api.i + 1); else setAuto(false); } }, 100); } }
    function setSrc(v){ src.hidden = !v; $('[data-k="src"]').setAttribute("aria-pressed", String(v)); }
    function full(){ if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(function(){}); }
    function close(){ if (!cur) return; cur = null; clearInterval(aR); document.removeEventListener("keydown", key, true); if (document.fullscreenElement) document.exitFullscreen().catch(function(){}); api.destroy(); el.remove(); document.documentElement.classList.remove("sb3-on"); if (back && back.focus) try { back.focus(); } catch(e){} if (o.onClose) o.onClose(); }
    function act(k){ if (k === "prev") go(-1); else if (k === "next") go(1); else if (k === "auto") setAuto(!auto); else if (k === "src") setSrc(src.hidden); else if (k === "full") full(); else if (k === "close") close(); }
    function key(ev){ if (ev.ctrlKey || ev.metaKey || ev.altKey) return; var k = ev.key, used = true;
      if (k === "ArrowRight" || k === "PageDown" || (k === " " && !(ev.target && ev.target.tagName === "BUTTON"))) go(1); else if (k === "ArrowLeft" || k === "PageUp") go(-1); else if (k === "Home") api.go(0); else if (k === "End") api.go(api.scenes.length - 1);
      else if (/^[1-9]$/.test(k)) { if (+k <= api.scenes.length) api.go(+k - 1); } else if (/^a$/i.test(k)) act("auto"); else if (/^d$/i.test(k)) act("src"); else if (/^f$/i.test(k)) full(); else if (/^h$/i.test(k)) el.classList.toggle("clean"); else if (k === "Escape"){ if (!src.hidden) setSrc(false); else close(); } else used = false;
      if (used){ ev.preventDefault(); ev.stopPropagation(); } }
    el.addEventListener("click", function(ev){ var b = ev.target.closest("[data-k],[data-i]"); if (!b) return; if (b.dataset.i != null) api.go(+b.dataset.i); else act(b.dataset.k); if (b.isConnected && ev.detail) b.blur(); });
    document.addEventListener("keydown", key, true);
    cur = { close: close, api: api, el: el, auto: setAuto, update: function(data, what){ D = data; if (what){ note = what; api.update(data); } else { stamp(); facts(); } } };
    el.focus({ preventScroll: true }); var i0 = clamp((o.scene || 1) - 1, 0, api.scenes.length - 1); api.go(i0, i0 ? "cut" : "seed");
    return cur;
  }
  window.SB3D = { ok: ok, mount: mount, show: show, scenes: scenes, COL: COL, get cur(){ return cur; } };
})();
