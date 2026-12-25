/* Sự kiện MKT — CỬ ĐỘNG CỦA NGƯỜI (v9.0): mỗi việc trong lịch (đi, ngồi nghe, cầm hàng xem, thực hành…) ứng với đoạn cử động nào, tay đặt ở đâu, cầm gì.
   Dáng tính lại từ giây t, không nhớ khung hình trước ⇒ tua tới tua lui ra đúng một cảnh. Hệ toạ độ của người: x sang trái, y lên, z tới trước; mét, trước khi thu theo chiều cao. */
import { X } from "./nguoi.js";

const L = X.L, P = X.R, PI = Math.PI, S = Math.sin, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mem = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
export const NGOI = /^(ngoi|viet|go|thuc hanh|vo tay ngoi|gio tay|nghe demo|doc ngoi)$/;

/* danh sách đoạn cử động thay nhau theo thời gian, chuyển mềm trong nửa giây */
const luan = (D, t, h, d) => { const q = t / d + h * 7.3, i = Math.floor(q), f = q - i, n = D.length, o = Math.floor(h * 97), g = j => D[(j * 5 + o + (j >> 2)) % n], s = t + h * 41, A = g(i), B = g(i + 1), k = 1 - .55 / d; return f > k && A !== B ? [{ ten: A, s }, { ten: B, s, w: mem(k, 1, f) }] : [{ ten: A, s }]; };
const NOI = ["noi", "noi2", "noi3", "noi4"], NGHE = ["nghe", "nghe2", "dung2", "nghe"], DUNG = ["dung", "dung2", "tho", "dung"];

/* ── đoạn cử động nền ── */
export function nen(s, a, t, o) {   /* o: { ban: ghế có bàn trước mặt, noi: 0..1 đang nói } */
  const k = s.k, h = a.h, u = t - s.a, p = t + h * 41, ngoi = o.ban ? ["ban", "ban2", "ban", "bannghi"] : ["ngoi", "ngoi2", "ngoi", "ngoinhin"], tren = (duoi, ten, x = p) => [{ ten: duoi, s: p, tren: { ten, s: x } }];
  switch (k) {
    case "ngoi": return luan(ngoi, t, h, 7);
    case "nghe demo": return luan(o.ban ? ["ban", "ngoinhin", "ban", "ngoi2"] : ["ngoi", "ngoinhin", "ngoi2"], t, h, 6);
    case "viet": case "thuc hanh": case "doc ngoi": return [{ ten: o.ban ? "ban" : "ngoi", s: p }];
    case "go": return [{ ten: "ban", s: p }];
    case "vo tay ngoi": return tren(o.ban ? "ban" : "ngoi", "votay");
    case "vo tay": return [{ ten: "votay", s: p }];
    case "gio tay": return [{ ten: o.ban ? "ban" : "ngoi", s: p }];
    case "hoi": case "noi": return luan(NOI, t, h, 5.5);
    case "giang": return luan(["noi3", "dan", "noi2", "gtt", "noi", "noi4"], t, h, 5);
    case "chi man": return [{ ten: o.ben < 0 ? "gtp" : "gtt", s: u + .4 }];
    case "gioi thieu": return luan(["gtp", "noi2"], t, h, 4);
    case "nghe": case "xem": return luan(NGHE, t, h, 5);
    case "tro chuyen": case "hoi han": case "tu van": { const A = luan(NGHE, t, h, 6), B = luan(NOI, t, h, 5); if (o.noi <= 0) return A; if (o.noi >= 1) return B; return [A[0], { ...B[0], w: o.noi }]; }
    case "cuoi": return [{ ten: "cuoi", s: p }];
    case "dat": case "xep": case "demo": return [{ ten: "lamban", s: p }];
    case "lay": return [{ ten: "lamgiua", s: p }];
    case "dat qua": return [{ ten: "dung", s: p }];   /* đứng sau ghế, với tay qua lưng ghế đặt đồ lên bàn */
    case "nghi": return h > .55 ? [{ ten: "dt", s: p }] : [{ ten: "nghi", s: p }];
    case "nhin": return luan(["nhin", "cho", "dung"], t, h, 5);
    case "moi": return [{ ten: "dung", s: p }, { ten: "moi", s: u % 3.4, w: mem(0, .3, u % 3.4) * (1 - mem(2.7, 3.3, u % 3.4)) }];
    case "chao": return [{ ten: "dung", s: p }, { ten: "vay", s: Math.min(u, 2.7), w: mem(0, .3, u) * (1 - mem(2.1, 2.7, u)) }];
    case "uong": { const q = (u + h * 5) % 9; return q < 5.5 ? [{ ten: "ly", s: p }] : [{ ten: "ly", s: p }, { ten: "uong", s: q - 5.5, w: mem(5.5, 5.9, q) * (1 - mem(8.4, 9, q)) }]; }
    case "cho": return luan(["cho", "dung2", "nhin", "tho"], t, h, 5);
    default: return luan(DUNG, t, h, 7);
  }
}
/* đang đi: bước chân khớp với quãng đường nên chân không trượt */
export const buoc = (a, l, w, kho) => { const d = kho; return [{ ten: "dung", s: a.h * 9 }, { ten: "di", s: (l / (d.b * a.cao) + a.h) * d.n / d.f, w: w }]; };

/* ── cúi, quay đầu: gọi trước khi tính dáng. w: độ đậm 0..1 ── */
export function than(D, s, a, t, w, o) {
  if (w <= 0) return; const k = s.k, u = t - s.a, h = a.h, cui = g => { D.xoay(X.Spine, 1, 0, 0, g * .3 * w).xoay(X.Spine1, 1, 0, 0, g * .4 * w).xoay(X.Spine2, 1, 0, 0, g * .3 * w); }, dau = (x, y = 0) => { D.xoay(X.Neck, 1, 0, 0, x * .4 * w); D.xoay(X.Head, 1, 0, 0, x * .6 * w); if (y) D.xoay(X.Head, 0, 1, 0, y * w); };
  switch (k) {
    case "viet": cui(.16); dau(.42 + .04 * S(t * .7 + h * 9)); break;
    case "go": cui(.1); dau(.26 + .03 * S(t * .6 + h * 9), .1 * S(t * .3 + h)); break;
    case "thuc hanh": cui(.26 + .02 * S(t * .5 + h * 7)); dau(.5 + .03 * S(t * .8 + h * 5)); break;
    case "nghe demo": dau(-.06); break;
    case "demo": dau(.12 + .1 * S(t * .35), .3 * mem(.6, 1, S(t * .42 + 1))); break;
    case "doc ngoi": cui(.08); dau(.34); break;
    case "quet": dau(.1); break;
    case "cam xem": case "doc": dau(.34 + .05 * S(t * .9 + h * 9), .1 * S(t * .5 + h * 7)); break;
    case "dat qua": { const q = mem(0, .45, u); cui(.5 * q); dau(.16 * q, .18 * S(t * .9 + h * 6)); break; }
    case "ngam": cui(.2); dau(.26, .35 * S(t * .8 + h * 6)); break;
    case "viet dung": cui(.42); dau(.3); break;
    case "chi": cui(.4); dau(.2, .22 * mem(.5, .9, S(t * .8 + h * 6))); break;
    case "bat": break;
    case "lac": dau(.05, .32 * S(t * 8) * (1 - mem(.7, 1, u))); break;
    case "nang": { const q = mem(0, 2, u % 3.4); cui(.55 * (1 - q)); dau(-.25 * q + .2 * (1 - q)); break; }
    case "ha": { const q = 1 - mem(0, 2, u); cui(.5 * (1 - q)); dau(-.25 * q + .2 * (1 - q)); break; }
    case "cui": { const q = mem(0, .7, u) * (1 - mem(1.5, 2.2, u)); cui(.62 * q); dau(.28 * q); break; }
    case "chup": case "quay": dau(.02); break;
    case "nhan": case "phat": dau(.16); break;
  }
  if (o && o.nhin) { D.xoay(X.Spine2, 0, 1, 0, o.nhin * .22 * w); D.xoay(X.Neck, 0, 1, 0, o.nhin * .28 * w); D.xoay(X.Head, 0, 1, 0, o.nhin * .4 * w); }
}

/* ── tay: gọi sau khi tính dáng. Trả về đồ đang cầm: [tên, x, y, z, xoay x, xoay y] trong hệ của người, hoặc [tên, "P"|"L"] = dính vào bàn tay ── */
const LEN = [0, 0, 1, 0, 1, 0], HOP = [0, .25, 1, 0, 1, 0];
const haiTay = (D, w, rong, y, z, g = .55, ng = LEN) => { D.tay(L, rong, y, z, w, .8, -.9, -.4, [-.25 + (ng[0] || 0), ng[1], ng[2], ng[3], ng[4], ng[5]]); D.tay(P, -rong, y, z, w, -.8, -.9, -.4, [.25 - (ng[0] || 0), ng[1], ng[2], ng[3], ng[4], ng[5]]); if (w > .4) { D.nam(L, g * w, .2 * w); D.nam(P, g * w, .2 * w); } };
export function tay(D, s, a, t, w, o) {
  if (w <= 0) return null; const k = s.k, u = t - s.a, h = a.h, c = a.cao, cam = s.cam, y0 = .79 / c, b = S(t * 1.1 + h * 9), g = S(t * 5.2 + h * 7), n = S(t * 9 + h * 5);
  switch (k) {
    case "di": {
      if (cam === "thung") { haiTay(D, w, .15, .98, .27); return ["thung", 0, 1.03, .4, 0, 0]; } if (cam === "to") { haiTay(D, w, .14, 1.05, .2); return ["to", 0, 1.1, .3, -.25, 0]; } if (cam === "ong") { haiTay(D, w, .2, 1.02, .2, .9); return ["ong", 0, 1.04, .29, 0, 0]; }
      if (cam === "may") { haiTay(D, w, .06, 1.12, .2, .7); return ["may", 0, 1.17, .28, 0, 0]; } if (cam === "ly") { D.tay(P, -.19, 1.08, .2, w, -.8, -1, -.5, [.5, .1, 1, 0, 1, 0]).nam(P, .7 * w, .3); return ["ly", "P"]; } if (cam === "tui" || cam === "coi") { D.tay(P, -.25, .77, .02 + .05 * S(o.pha || 0), w * .8, -.3, 0, -1).nam(P, .9 * w, .4); return [cam, "P"]; } if (cam === "hop") { D.tay(P, -.12, 1.08, .24, w, -.8, -1, -.5, [.4, .2, 1, 0, 1, 0]).nam(P, .5 * w); return ["hop", "P"]; } if (cam === "micro") { D.tay(P, -.17, 1.12, .2, w, -.8, -1, -.5, [.5, .4, .8, 0, 1, 0]).nam(P, .9 * w); return ["micro", "P"]; } return null; }
    case "viet": D.tay(P, -.1 + .012 * n, y0 + .035, .32 + .01 * S(t * 13 + h), w, -.7, -.2, -.5, [.35, -.25, 1, .6, .7, 0]).nam(P, .55 * w, .5); D.tay(L, .15, y0 + .03, .3, w, .8, -.1, -.4, [-.7, -.12, 1, -.3, .8, 0]).nam(L, .15 * w); return o.ban ? ["but", "P"] : ["bia", 0, .74, .3, 1.1, 0];
    case "go": D.tay(P, -.09, y0 + .055, .3 + .008 * g, w, -.8, -.2, -.4, [.15, -.35, 1, .5, .8, 0]).nam(P, (.3 + .12 * n) * w, .1); D.tay(L, .09, y0 + .055, .3 - .008 * g, w, .8, -.2, -.4, [-.15, -.35, 1, -.5, .8, 0]).nam(L, (.3 - .12 * n) * w, .1); return null;
    /* thực hành: tay phải cầm dụng cụ làm trên mô hình, tay trái giữ */
    case "thuc hanh": { const q = S(t * 1.7 + h * 11), e = S(t * 3.1 + h * 5); D.tay(P, -.075 + .02 * q, y0 + .125 + .012 * e, .405 + .012 * q, w, -.9, .05, -.35, [.5, -.75, .8, .5, .6, .3]).nam(P, .5 * w, .75); D.tay(L, .085 + .008 * e, y0 + .1, .4, w, .9, .05, -.35, [-.6, -.6, .8, -.5, .6, .3]).nam(L, .5 * w, .7); return ["cu", "P"]; }
    case "demo": { const q = S(t * 1.5), e = S(t * 2.7), y = y0 + .16; D.tay(P, -.085 + .025 * q, y + .02 * e, .34, w, -.9, -.2, -.35, [.5, -.7, .8, .5, .6, .3]).nam(P, .5 * w, .75); D.tay(L, .085, y - .01, .34 + .01 * e, w, .9, -.2, -.35, [-.6, -.6, .8, -.5, .6, .3]).nam(L, .5 * w, .7); return ["cu", "P"]; }
    case "doc ngoi": haiTay(D, w, .11, y0 + .13, .26, .5, [0, .5, 1, 0, 1, 0]); return ["to", 0, y0 + .24, .37, -.7, 0];
    case "gio tay": { const q = mem(.05, .55, u); if (q > 0) D.tay(P, -.2, 1.52, .1, w * q, -1, 0, -.2, [0, 1, .1, .6, 0, .6]).nam(P, .12); return null; }
    case "hoi": D.tay(P, -.045, 1.335, .19, w, -.9, -.9, 0, [.35, .8, .1, .1, .5, 1]).nam(P, .95 * w, .5); return ["micro", "P"];
    case "nang": { const q = mem(0, 2, u % 3.4); haiTay(D, w, .22, .95 + .82 * q, .34, .6, [0, .5 + q, 1, 0, 1, 0]); return null; }
    case "ha": { const q = 1 - mem(0, 2, u); haiTay(D, w, .22, .95 + .82 * q, .34, .6, [0, .5 + q, 1, 0, 1, 0]); return null; }
    case "bat": { const q = mem(0, .4, u) * (1 - mem(.75, .95, u)); D.tay(P, -.14, 1.24, .42, w * q, -.6, -1, -.2, [0, .1, 1, 1, 0, 0]).nam(P, .35 * w); return null; }
    case "lay": { const q = mem(0, .6, u) * (1 - mem(1.2, 1.9, u)); D.tay(P, -.14, y0 + .1 + .22 * (1 - q), .22 + .24 * q, w, -.8, -.8, -.4, [.2, -.1, 1, 0, 1, 0]).nam(P, .55 * w, .3); return u > .9 ? ["ly", "P"] : null; }
    case "ly": return null;
    case "phat": { const q = .5 - .5 * Math.cos(t * 2.6 + h * 6); D.tay(P, -.12, 1 + .06 * q, .24 + .24 * q, w, -.8, -1, -.4, [.15, 0, 1, 0, 1, 0]).nam(P, .4 * w, .3); return [a.quaTay || "to nho", "P"]; }
    case "nhan": { const q = mem(.1, .6, u); D.tay(P, -.12, 1.02, .22 + .22 * q, w, -.8, -1, -.4, [.15, .05, 1, .6, .6, 0]).nam(P, .25 * w, .2); return u > .7 ? ["to nho", "P"] : null; }
    case "dua": D.tay(P, -.06, 1.16, .5, w, -.7, -1, -.2, [.1, .5, .9, .6, .6, 0]).nam(P, .9 * w, .5); return ["micro", "P"];
    case "chi": { const q = mem(-.2, .3, S(t * 1.3 + h * 6)); D.tay(P, -.1 + .05 * S(t * .9 + h), y0 + .24 - .1 * q, .46 + .04 * q, w, -.8, -.7, -.3, [.1, -.55, 1, .5, .7, 0]).nam(P, .75 * w, .5); D.tay(L, .2, y0 + .06, .28, w * .85, .8, -.4, -.4, [-.2, -.2, 1, -1, .3, 0]); return null; }
    case "viet dung": D.tay(P, -.11 + .02 * n, y0 + .05, .42 + .01 * S(t * 13 + h), w, -.8, -.4, -.4, [.3, -.45, 1, .5, .7, 0]).nam(P, .55 * w, .55); D.tay(L, .17, y0 + .035, .36, w, .8, -.4, -.4, [-.35, -.2, 1, -.8, .5, 0]); return ["but", "P"];
    case "cam xem": { const q = .16 * S(t * .7 + h * 8); haiTay(D, w, .085, 1.12 + .02 * b, .24, .5, HOP); return [cam === "tui" || cam === "coi" || !cam ? "hop" : cam, 0, 1.2 + .02 * b, .37, -.5 + q, .7 * S(t * .8 + h * 5)]; }
    case "doc": haiTay(D, w, .12, 1.1, .22, .45, [0, .5, 1, 0, 1, 0]); return ["to", 0, 1.22, .33, -.75, 0];
    case "dat qua": { const q = mem(0, .5, u), e = S(t * 3.2 + h * 6); haiTay(D, w, .15 + .02 * e, 1.16 - .02 * q + .035 * e, .44 + .2 * q, .5, HOP); return null; }
    case "ngam": if (h > .45) { D.tay(P, -.12, .98 + .05 * b, .36, w * mem(.2, .7, S(t * .9 + h * 4) + .4), -.8, -.8, -.3, [.1, -.5, 1, .6, .6, 0]).nam(P, .4 * w); } return null;
    case "tu van": if (cam === "hop") { const q = o.noi || 0; D.tay(L, .1, 1.05 + .06 * q, .26 + .06 * q, w, .8, -1, -.4, [-.2, .2, 1, 0, 1, 0]).nam(L, .45 * w, .3); return ["hop", "L"]; } return null;
    case "tro chuyen": case "hoi han": if (cam === "ly") { D.tay(P, -.16, 1.08, .2, w, -.8, -1, -.5, [.5, .1, 1, 0, 1, 0]).nam(P, .7 * w, .3); return ["ly", "P"]; } if (cam === "tui" || cam === "coi") { D.tay(P, -.24, .77, .03, w * .85, -.3, 0, -1).nam(P, .9 * w, .4); return [cam, "P"]; } if (cam === "hop") { D.tay(L, .1, 1.05, .24, w, .8, -1, -.4, [-.2, .2, 1, 0, 1, 0]).nam(L, .5 * w); return ["hop", "L"]; } if (cam === "to nho") { D.tay(L, .13, .98, .2, w, .7, -1, -.4, [-.3, .2, 1, 0, 1, 0]).nam(L, .5 * w); return ["to nho", "L"]; } return null;
    case "chup": { const q = mem(0, .4, u); haiTay(D, w * q, .062, 1.44, .2, .85, [0, .7, .8, 0, 0, 1]); return ["may", 0, 1.515, .285, 0, 0]; }
    case "quay": haiTay(D, w, .07, 1.33 + .012 * b, .3, .9, [0, .4, 1, 0, 1, 0]); return ["may", 0, 1.42 + .012 * b, .4, 0, 0];
    case "quet": D.tay(P, -.075, 1.24, .31, w, -.8, -1, -.3, [.35, .9, .3, .3, .2, 1]).nam(P, .4 * w, .3); D.tay(L, .09, 1.2, .29, w * .9, .8, -1, -.3, [-.5, .7, .4, 0, .4, 1]).nam(L, .4 * w); return ["dt", 0, 1.335, .365, -.12, 0];
    case "nghi": return h > .55 ? ["dt", "P"] : null;
    case "uong": return ["ly", "P"];
    case "tao dang": if (cam === "tui" || cam === "coi") { D.tay(P, -.24, .77, .03, w * .85, -.3, 0, -1).nam(P, .9 * w, .4); return [cam, "P"]; } if (h > .72) { D.tay(P, -.24, 1.36, .2, w * mem(.2, .7, u), -.9, -1, -.1, [.1, 1, .2, 1, 0, .3]).nam(P, .1); } else if (h < .4) { haiTay(D, w, .04, .92, .17, .35, [0, -.5, .7, 0, .5, 1]); } return null;
    case "vo tay ngoi": case "vo tay": return null;
    default:
      if (cam === "may") { haiTay(D, w, .06, 1.1, .2, .7); return ["may", 0, 1.15, .28, 0, 0]; } if (cam === "tui" || cam === "coi") { D.tay(P, -.24, .77, .03, w * .85, -.3, 0, -1).nam(P, .9 * w, .4); return [cam, "P"]; } if (cam === "ly") { D.tay(P, -.16, 1.08, .2, w, -.8, -1, -.5, [.5, .1, 1, 0, 1, 0]).nam(P, .7 * w, .3); return ["ly", "P"]; } if (cam === "micro") { D.tay(P, -.15, 1.12, .2, w, -.8, -1, -.5, [.5, .4, .8, 0, 1, 0]).nam(P, .9 * w); return ["micro", "P"]; } return null;
  }
}
/* miệng nói và chớp mắt */
export const mat = (D, a, t, noi) => { const q = (t * .9 + a.h * 60) % 4.3, c = q < .16 ? S(q / .16 * PI) : 0; D.mat(noi ? .05 + .09 * Math.max(0, S(t * 11 + a.h * 9) * .6 + S(t * 17 + a.h * 5) * .5) : 0, c * .55); };
export const NOIK = /^(noi|giang|chi man|hoi|gioi thieu|moi|demo)$/;
