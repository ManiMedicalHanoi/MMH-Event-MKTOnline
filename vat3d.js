/* Sự kiện MKT — VẬT 3D dùng trong phòng sự kiện (v6.1): người, ghế, khăn bàn, chai nước, giàn đèn, cây, đúng tỷ lệ thật (mét).
   Chỉ dựng hình khối, không đụng dữ liệu. phong.js gọi một lần cho mỗi khung vẽ rồi dùng lại cho mọi sự kiện. */
import * as T from "./lib3/three.module.min.js";
import { RoundedBoxGeometry } from "./lib3/RoundedBoxGeometry.js";
import { mergeGeometries } from "./lib3/BufferGeometryUtils.js";

const PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z), UP = V(0, 1, 0);
const strip = g => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (k !== "position" && k !== "normal") q.deleteAttribute(k); return q; };
export const gop = L => mergeGeometries(L.map(strip));
const dat = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { g.applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, "YXZ")), V(1, 1, 1))); return g; };
/* NHE = 1: dựng bản nhẹ cho đám đông (khoảng 1/3 số mặt, pháp tuyến vẫn mượt nên nhìn như nhau ở cỡ hiển thị thật) */
let NHE = 0; const nhe = (f, k) => { NHE = k ? 1 : 0; try { return f(); } finally { NHE = 0; } };
/* ống thuôn từ a tới b, hai đầu tròn: cánh tay, ống chân */
function ong(a, b, r0, r1, n = 10) {
  const K = NHE ? 2 : 4; if (NHE) n = Math.max(4, Math.round(n * .7)); const A = V(...a), B = V(...b), d = B.clone().sub(A), l = d.length(), P = []; for (let i = 0; i <= K; i++) { const t = -PI / 2 + i / K * PI / 2; P.push(new T.Vector2(Math.max(.0004, Math.cos(t) * r0), Math.sin(t) * r0)); } for (let i = 0; i <= K; i++) { const t = i / K * PI / 2; P.push(new T.Vector2(Math.max(.0004, Math.cos(t) * r1), l + Math.sin(t) * r1)); }
  const g = new T.LatheGeometry(P, n); g.applyMatrix4(new T.Matrix4().compose(A, new T.Quaternion().setFromUnitVectors(UP, d.normalize()), V(1, 1, 1))); return g;
}
/* thân áo: tiết diện bầu dục, vai rộng dần, cổ thon */
function than(y0, h, n = 18) {
  const M = [[0, .158, .105], [.1, .152, .1], [.28, .15, .102], [.5, .168, .112], [.7, .19, .115], [.84, .2, .104], [.92, .175, .09], [.975, .1, .07], [1, .062, .06]], g = new T.CylinderGeometry(1, 1, 1, NHE ? 11 : n, NHE ? 11 : 24, false), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5; let k = 0; while (k < M.length - 2 && t > M[k + 1][0]) k++; const u = Math.min(1, Math.max(0, (t - M[k][0]) / (M[k + 1][0] - M[k][0]))), s = u * u * (3 - 2 * u), a = M[k][1] + (M[k + 1][1] - M[k][1]) * s, b = M[k][2] + (M[k + 1][2] - M[k][2]) * s; p.setXYZ(i, p.getX(i) * a, y0 + t * h, p.getZ(i) * b); }
  g.computeVertexNormals(); return g;
}
const giay = (x, z, y = 0) => dat(new RoundedBoxGeometry(.088, .062, .25, NHE ? 1 : 2, .03), x, y + .032, z + .045);
const cau = (r, x, y, z, sx = 1, sy = 1, sz = 1, n = 14) => { if (NHE) n = Math.max(5, Math.round(n * .68)); const g = new T.SphereGeometry(r, n, Math.round(n * .75)); g.scale(sx, sy, sz); return g.translate(x, y, z); };
/* đầu: sọ + hàm + cổ + tai; tóc ngắn và tóc dài */
const dau = y => [cau(.098, 0, y + .02, 0, .93, 1.14, 1.03, 16), cau(.075, 0, y - .052, .018, .9, .95, .95, 12), ong([0, y - .2, -.012], [0, y - .06, -.004], .054, .049, 10), cau(.02, .094, y - .005, .002, .6, 1.2, 1, 6), cau(.02, -.094, y - .005, .002, .6, 1.2, 1, 6), cau(.016, 0, y - .012, .1, .8, 1.3, 1, 6)];
const toc = (y, dai) => { const g = new T.SphereGeometry(.108, NHE ? 12 : 18, NHE ? 8 : 12, 0, PI * 2, 0, 1.78); g.scale(.96, 1.13, 1.05); g.rotateX(-.42); g.translate(0, y + .027, -.008); const L = [g]; if (dai) L.push(cau(.098, 0, y - .075, -.055, 1, 1.35, .55, 12), cau(.045, .078, y - .08, -.01, .6, 2.1, .9, 8), cau(.045, -.078, y - .08, -.01, .6, 2.1, .9, 8)); return gop(L); };
/* cổ áo sơ mi + cà vạt nhìn từ phía trước */
const coAo = (y, z) => { const g = new T.BufferGeometry(), P = [-.042, y + .012, z - .012, .042, y + .012, z - .012, 0, y - .17, z + .038]; g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };

export const nguoi = k => nhe(nguoi0, k), ghe = k => nhe(ghe0, k);
function nguoi0() {
  const H = 1.62, vai = 1.4, S = 1.2;   /* đứng: đầu ở 1,62 m; ngồi: đầu ở 1,2 m */
  const dung = {
    ao: gop([than(.86, .62), ...[-1, 1].flatMap(s => [ong([s * .185, vai - .02, 0], [s * .235, 1.13, -.02], .058, .044), ong([s * .235, 1.13, -.02], [s * .205, .9, .09], .044, .033)])]),
    quan: gop([cau(.16, 0, .9, 0, 1, .72, .68), ...[-1, 1].flatMap(s => [ong([s * .083, .88, 0], [s * .092, .48, .012], .082, .056), ong([s * .092, .48, .012], [s * .098, .09, -.01], .056, .04), giay(s * .1, .01)])]),
    da: gop([...dau(H), ...[-1, 1].map(s => cau(.036, s * .2, .865, .105, .8, 1.25, .8, 8))]), toc: toc(H), toc2: toc(H, 1), so: coAo(1.45, .086) };
  const ngoi = {
    ao: gop([than(.45, .6), ...[-1, 1].flatMap(s => [ong([s * .185, .97, 0], [s * .245, .73, .05], .057, .044), ong([s * .245, .73, .05], [s * .13, .66, .3], .044, .033)])]),
    quan: gop([cau(.165, 0, .5, -.01, 1, .6, .85), ...[-1, 1].flatMap(s => [ong([s * .085, .51, .02], [s * .105, .52, .42], .08, .062), ong([s * .105, .52, .42], [s * .11, .1, .43], .06, .042), giay(s * .11, .45)])]),
    da: gop([...dau(S), ...[-1, 1].map(s => cau(.036, s * .115, .662, .33, .9, .7, 1.2, 8))]), toc: toc(S), toc2: toc(S, 1), so: coAo(1.03, .088) };
  return { dung, ngoi, H, S };
}
/* v8.0: NGƯỜI CÓ KHỚP cho phần Chạy thử (dien.js): từng đoạn tay chân dựng quanh khớp của nó, buông thẳng xuống theo -y, mặt nhìn về +z.
   Khớp háng cao .9, đùi dài .42, cẳng chân .42; khớp vai cao 1.385, cánh tay .27, cẳng tay .25. Thân lấy khớp háng làm gốc, đầu lấy chân cổ (1.42) làm gốc */
export const khop = k => nhe(khop0, k);
function khop0() {
  const H = 1.62, ha = (g, y) => g.translate(0, y, 0);
  return { than: ha(gop([than(.86, .62)]), -.9), co: ha(coAo(1.45, .086), -.9), hong: ha(gop([cau(.15, 0, .87, 0, 1, .66, .66)]), -.9), dau: ha(gop(dau(H)), -1.42), toc: ha(toc(H), -1.42), toc2: ha(toc(H, 1), -1.42),
    canh: gop([ong([0, 0, 0], [0, -.27, 0], .057, .046)]), cang: gop([ong([0, 0, 0], [0, -.235, 0], .045, .034)]), ban: gop([cau(.037, 0, -.272, 0, .8, 1.25, .8, 8)]),
    dui: gop([ong([0, 0, 0], [0, -.42, 0], .084, .058)]), chan: gop([ong([0, 0, 0], [0, -.4, 0], .057, .041), giay(0, 0, -.478)]) };
}
/* ghế hội nghị: nệm + lưng hơi cong, khung chân kim loại gộp riêng để giữ màu thép */
function ghe0() {
  const lung = new RoundedBoxGeometry(.45, .46, .05, NHE ? 2 : 4, .024), p = lung.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, p.getZ(i) + x * x * .28 - .012); } lung.computeVertexNormals();
  const C = [[-.2, .19], [.2, .19], [-.2, -.2], [.2, -.2]];
  return { nem: gop([dat(new RoundedBoxGeometry(.47, .075, .46, NHE ? 2 : 4, .034), 0, .455, .005), dat(lung, 0, .77, -.235, -.13)]),
    chan: gop([...C.map(([x, z]) => ong([x, .42, z], [x * 1.08, .012, z * 1.12], .012, .011, 6)), ...[-1, 1].map(s => ong([s * .2, .42, -.2], [s * .2, .6, -.225], .012, .011, 6)), ong([-.2, .415, .19], [.2, .415, .19], .009, .009, 6), ong([-.2, .415, -.2], [.2, .415, -.2], .009, .009, 6)]) };
}
/* khăn phủ bàn dài tới sàn, có nếp gấp: khối đơn vị 1 × 1 × 1, phần rủ gợn theo chu vi */
export function khan(n = 88) {
  const P = [], N = 4, q = n / 4, at = (i, y) => { const s = Math.floor(i / q) % 4, u = (i % q) / q - .5, w = Math.sin(i * PI * 2 * 5.5 / q + s) * (.006 + .017 * (1 - y)) + Math.sin(i * 2.1) * .003 * (1 - y), e = .5 + w + (1 - y) * .012; return s === 0 ? [u, y - .5, e] : s === 1 ? [e, y - .5, -u] : s === 2 ? [-u, y - .5, -e] : [-e, y - .5, u]; };
  for (let j = 0; j < N; j++) for (let i = 0; i < n; i++) { const a = at(i, j / N), b = at(i + 1, j / N), c = at(i + 1, (j + 1) / N), d = at(i, (j + 1) / N); P.push(...a, ...b, ...c, ...a, ...c, ...d); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
export const chai = () => new T.LatheGeometry([[0, 0], [.03, 0], [.032, .01], [.032, .14], [.026, .165], [.013, .185], [.013, .205], [0, .205]].map(q => new T.Vector2(q[0], q[1])), 14);
/* giàn đèn sân khấu: 2 ống chính + thanh chéo; đèn treo dựng riêng */
export function gian(w, r = .02, k = .2) { const L = [], n = Math.max(3, Math.round(w / .42)), y = [[0, 0], [k, 0], [k / 2, k * .8]]; y.forEach(([a, b]) => L.push(ong([-w / 2, b, a - k / 2], [w / 2, b, a - k / 2], r, r, 8))); for (let i = 0; i < n; i++) { const x0 = -w / 2 + i * w / n, x1 = x0 + w / n; L.push(ong([x0, 0, -k / 2], [x1, 0, k / 2], r * .5, r * .5, 5), ong([x0, 0, k / 2], [x1, k * .8, 0], r * .5, r * .5, 5), ong([x0, k * .8, 0], [x1, 0, -k / 2], r * .5, r * .5, 5)); } return gop(L); }
export const den = () => gop([dat(new T.CylinderGeometry(.075, .095, .26, 18), 0, 0, 0), dat(new T.CylinderGeometry(.06, .075, .06, 14), 0, .15, 0), ong([0, .16, 0], [0, .34, 0], .012, .012, 6)]);
/* cây trang trí trong chậu: lá là phiến cong toả ra */
export function cay(cao = 1.35) {
  const L = [], n = 22; for (let i = 0; i < n; i++) { const a = i * 2.4, t = i / n, l = .34 + .3 * Math.sin(t * PI), y = .42 + t * (cao - .75), nghieng = 1.15 - t * .85, g = new T.PlaneGeometry(.085 + .03 * Math.sin(t * PI), l, 2, 5), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const v = p.getY(j) / l + .5, x = p.getX(j); p.setXYZ(j, x * Math.sin(Math.min(PI, v * PI * .96 + .1)) * 1.1, v * l, -v * v * l * .34 + Math.abs(x) * .3); } g.computeVertexNormals(); dat(g, 0, 0, 0, nghieng); dat(g, Math.sin(a) * .03, y, Math.cos(a) * .03, 0, a); L.push(g); }
  return { la: gop(L), than: ong([0, .3, 0], [.01, cao - .3, 0], .02, .009, 7), chau: new T.LatheGeometry([[0, 0], [.13, 0], [.15, .02], [.185, .34], [.19, .36], [.17, .36], [.165, .33], [0, .33]].map(q => new T.Vector2(q[0], q[1])), 26) };
}
