/* Sự kiện MKT — PHIẾU BỐ TRÍ EXCEL GỬI ĐỊA ĐIỂM (v6.3). Đọc và ghi file .xlsx ngay trên trình duyệt, không dùng thư viện, không gọi máy chủ.
   Mẫu trắng: mau/phieu-bo-tri.xlsx, dựng bằng tools/xlsx/mau_phieu.py theo danh sách DONG dưới đây (sửa DONG ⇒ dựng lại mẫu).
   Đọc theo CHỮ ở cột Hạng mục và tiêu đề cột, không theo số ô ⇒ địa điểm thêm dòng, đổi thứ tự, lưu lại bằng Google Sheets / LibreOffice / WPS vẫn đọc được. */
import { nz } from "./bo-tri.js";

/* [mã, tên trên phiếu, cột được điền, lời nhắc khi bấm vào ô]. Cột: c Có/Không · n số lượng · w rộng · d sâu · h cao · v vị trí. Mục bắt đầu bằng { … } là tiêu đề nhóm */
export const DONG = [
  { ten: "PHÒNG", n: "", h: "CAO TRẦN (m)", v: "Ở PHÍA" },
  ["phong", "Hội trường", "wdh", "Rộng: bức tường có sân khấu. Sâu: từ sân khấu đến cuối phòng."],
  ["sanh", "Sảnh đón khách", "cwdhv", "Khu vực ngay trước cửa hội trường, nơi đặt bàn check-in và bàn trưng bày. Trái, phải tính khi nhìn về phía sân khấu."],
  { ten: "CỬA RA VÀO HỘI TRƯỜNG", n: "", d: "CÁCH GÓC (m)", h: "", v: "Ở TƯỜNG" },
  ["cua1", "Cửa 1", "cwdv", "Cách góc: đo đến giữa cửa. Cửa ở tường bên đo từ góc phía sân khấu, cửa ở tường cuối phòng hoặc phía sân khấu đo từ góc trái."], ["cua2", "Cửa 2", "cwdv"], ["cua3", "Cửa 3", "cwdv"], ["cua4", "Cửa 4", "cwdv"],
  { ten: "CHỖ NGỒI", n: "SỐ CHỖ" },
  ["rap", "Hàng ghế, không bàn", "cn"], ["lop", "Lớp học, bàn dài", "cn"], ["u", "Chữ U", "cn"], ["nhom", "Bàn nhóm 6 người", "cn"],
  { ten: "CHỖ NGỒI BUỔI CHIỀU (chỉ điền khi đổi kiểu xếp)", n: "SỐ CHỖ" },
  ["rap2", "Buổi chiều: hàng ghế, không bàn", "cn"], ["lop2", "Buổi chiều: lớp học, bàn dài", "cn"], ["u2", "Buổi chiều: chữ U", "cn"], ["nhom2", "Buổi chiều: bàn nhóm 6 người", "cn"],
  { ten: "TRONG HỘI TRƯỜNG", n: "SỐ LƯỢNG" },
  ["san", "Sân khấu", "cwd"], ["led", "Màn hình LED", "cnwh", "Ghi độ phân giải (px) vào cột Ghi chú."], ["buc", "Bục báo cáo viên", "cn"], ["ct", "Bàn chủ tọa", "cn"], ["kt", "Bàn kỹ thuật", "cn"], ["mq", "Vị trí máy quay", "cn"],
  ["them", "Bàn ghế bổ sung (bàn)", "cn"], ["gn", "Ghế dự phòng (ghế)", "cn"], ["cabin", "Cabin dịch", "cn"], ["cot", "Cột trong phòng", "cnwd", "Ghi số cột và kích thước một cột."], ["vach", "Vách ngăn", "cnwh"],
  { ten: "SẢNH ĐÓN KHÁCH", n: "SỐ LƯỢNG", v: "VỊ TRÍ" },
  ["ci", "Bàn check-in", "cnwv"], ["qr", "Bảng đăng ký QR", "cnv"], ["tb", "Bàn trưng bày sản phẩm", "cnv"], ["qua", "Bàn quà tặng", "cnwv"], ["bd", "Backdrop", "cnwhv"], ["sd", "Standee", "cnv"], ["po", "Poster", "cnv"], ["fl", "Giá tờ rơi", "cnv"], ["tea", "Tea break", "cnv"], ["cd", "Bảng chỉ dẫn", "cnv"], ["tm", "Cửa thang máy ra sảnh", "cn", "Khách ra thang máy có vào thẳng sảnh không. Ghi hướng đi vào cột Ghi chú."],
  { ten: "KỸ THUẬT VÀ LƯU Ý", n: "SỐ LƯỢNG", i: 1 },
  ["#micro", "Micro không dây", "cn"], ["#caiao", "Micro cài áo", "cn"], ["#loa", "Hệ thống loa trong hội trường", "c"], ["#chieu", "Máy chiếu", "cn"], ["#mang", "Internet riêng cho sự kiện", "c", "Ghi tốc độ hoặc tên mạng vào cột Ghi chú."], ["#dien", "Ổ điện tại sảnh", "cn"], ["#treo", "Được treo, dán lên tường", "c"], ["#thang", "Thang máy chở hàng", "c", "Ghi kích thước cửa thang vào cột Ghi chú."], ["#khac", "Lưu ý khác của địa điểm", ""]
];
/* thông tin chung: g = MMH điền, còn lại địa điểm điền */
export const TIN = [["ten", "Sự kiện", 1], ["ngay", "Ngày tổ chức", 1], ["khach", "Số khách dự kiến", 1], ["noi", "Địa điểm, tên phòng", 1], ["lienhe", "Người liên hệ của địa điểm"], ["dt", "Điện thoại, email"], ["setup", "Giờ bắt đầu lắp đặt"], ["tra", "Giờ trả phòng"]];
const TENV = { p: "Trong hội trường", s: "Ngoài sảnh" }, laTuong = k => /^(sanh|cua\d)$/.test(k), TENT = { p: "Bên phải", t: "Bên trái", s: "Cuối phòng", d: "Phía sân khấu" };
export const CHONT = { sanh: ["Bên phải", "Bên trái", "Cuối phòng"], cua: ["Bên phải", "Bên trái", "Cuối phòng", "Phía sân khấu"], v: ["Trong hội trường", "Ngoài sảnh"] };
const gon = s => nz(s).replace(/[^a-z0-9#/]+/g, " ").trim();
const THEO = new Map(DONG.filter(Array.isArray).map(r => [gon(r[1]), r])), THEOT = new Map(TIN.map(r => [gon(r[1]), r[0]]));

/* ───────── file zip ───────── */
const u8 = s => new TextEncoder().encode(s), chuoi = b => new TextDecoder().decode(b);
async function giaiNen(b) { const s = new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw")); return new Uint8Array(await new Response(s).arrayBuffer()); }
async function moZip(buf) {
  const b = new Uint8Array(buf), v = new DataView(b.buffer, b.byteOffset, b.byteLength); let e = b.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error("File này không phải file Excel .xlsx.");
  const n = v.getUint16(e + 10, true), Z = new Map(); let p = v.getUint32(e + 16, true);
  for (let i = 0; i < n; i++) { if (v.getUint32(p, true) !== 0x02014b50) throw new Error("File Excel bị hỏng, chưa đọc được."); const k = v.getUint16(p + 10, true), dai = v.getUint32(p + 20, true), a = v.getUint16(p + 28, true), c = v.getUint16(p + 30, true), d = v.getUint16(p + 32, true), q = v.getUint32(p + 42, true), ten = chuoi(b.subarray(p + 46, p + 46 + a)); const o = q + 30 + v.getUint16(q + 26, true) + v.getUint16(q + 28, true); Z.set(ten, { k, b: b.subarray(o, o + dai) }); p += 46 + a + c + d; }
  return Z;
}
const lay = async (Z, t) => { const f = Z.get(t); return f ? (f.k ? giaiNen(f.b) : f.b) : null; }, layXml = async (Z, t) => { const b = await lay(Z, t); return b ? new DOMParser().parseFromString(chuoi(b), "application/xml") : null; };
let bang = null; function crc(b) { if (!bang) { bang = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? c >>> 1 ^ 0xedb88320 : c >>> 1; bang[i] = c; } } let c = -1; for (let i = 0; i < b.length; i++) c = bang[(c ^ b[i]) & 255] ^ c >>> 8; return (c ^ -1) >>> 0; }
function dongZip(L) {   /* [[tên, nội dung]] ⇒ zip không nén */
  const P = [], M = []; let o = 0; L.forEach(([t, b]) => { const n = u8(t), c = crc(b), h = new DataView(new ArrayBuffer(30)); [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x800, 2], [12, 0x21, 2], [14, c, 4], [18, b.length, 4], [22, b.length, 4], [26, n.length, 2]].forEach(x => x[2] === 4 ? h.setUint32(x[0], x[1], true) : h.setUint16(x[0], x[1], true)); P.push(new Uint8Array(h.buffer), n, b);
    const m = new DataView(new ArrayBuffer(46)); [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x800, 2], [14, 0x21, 2], [16, c, 4], [20, b.length, 4], [24, b.length, 4], [28, n.length, 2], [42, o, 4]].forEach(x => x[2] === 4 ? m.setUint32(x[0], x[1], true) : m.setUint16(x[0], x[1], true)); M.push(new Uint8Array(m.buffer), n); o += 30 + n.length + b.length; });
  const s = M.reduce((a, x) => a + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, L.length, true); e.setUint16(10, L.length, true); e.setUint32(12, s, true); e.setUint32(16, o, true); return new Blob([...P, ...M, new Uint8Array(e.buffer)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

/* ───────── đọc trang tính ───────── */
const the = (n, t) => Array.from(n.getElementsByTagNameNS("*", t)), cot = a => a.replace(/\d/g, "");
async function trang(Z) {   /* đường dẫn mọi trang tính, theo thứ tự trong file */
  const w = await layXml(Z, "xl/workbook.xml"), r = await layXml(Z, "xl/_rels/workbook.xml.rels"); if (!w || !r) throw new Error("File này không phải file Excel .xlsx.");
  const R = {}; the(r, "Relationship").forEach(x => { const t = x.getAttribute("Target"); R[x.getAttribute("Id")] = t[0] === "/" ? t.slice(1) : "xl/" + t.replace(/^\.\//, ""); }); return the(w, "sheet").map(s => R[s.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id") || s.getAttribute("r:id")]).filter(Boolean);
}
async function chung(Z) { const x = await layXml(Z, "xl/sharedStrings.xml"); return x ? the(x, "si").map(s => the(s, "t").filter(t => t.parentNode.localName !== "rPh").map(t => t.textContent).join("")) : []; }
const giaTri = (c, S) => { const t = c.getAttribute("t"), v = the(c, "v")[0]; if (t === "inlineStr") return the(c, "t").map(x => x.textContent).join(""); if (!v) return ""; if (t === "s") return S[+v.textContent] || ""; if (t === "b") return v.textContent === "1" ? "Có" : "Không"; if (t === "str" || t === "e") return t === "e" ? "" : v.textContent; return +v.textContent; };
const COTT = [["co / khong", "c"], ["so luong", "n"], ["so cho", "n"], ["rong", "w"], ["sau", "d"], ["cach goc", "d"], ["cao", "h"], ["vi tri", "v"], ["o phia", "v"], ["o tuong", "v"], ["ghi chu", "g"]];
/* ⇒ { x: tài liệu XML, tin:{mã: ô}, dong:{mã:{cột: địa chỉ}}, o: địa chỉ ⇒ thẻ c, S } hoặc null khi không phải phiếu bố trí */
async function doTim(Z, duong, S) {
  const x = await layXml(Z, duong); if (!x) return null; const o = new Map(), tin = {}, dong = {}, la = []; let M = null, B = "";
  the(x, "row").forEach(r => { const C = the(r, "c"); C.forEach(c => { if (c.getAttribute("r")) o.set(c.getAttribute("r"), c); }); const T = C.map(c => [c.getAttribute("r") || "", giaTri(c, S)]).filter(q => q[0] && q[1] !== ""), so = (C.length && (C[0].getAttribute("r") || "").replace(/\D/g, "")) || r.getAttribute("r"); if (!T.length) return;
    if (T.some(q => gon(q[1]) === "co / khong")) { M = {}; B = cot(T[0][0]); T.slice(1).forEach(q => { const k = COTT.find(m => gon(q[1]).startsWith(m[0])); if (k) M[k[1]] = cot(q[0]); }); return; }
    const k0 = gon(T[0][1]); if (!M) { const k = THEOT.get(k0); if (k) { const j = C.findIndex(c => c.getAttribute("r") === T[0][0]), n = C[j + 1]; tin[k] = n ? n.getAttribute("r") : ""; } return; }
    const d = THEO.get(k0); if (d && cot(T[0][0]) === B && !dong[d[0]]) { dong[d[0]] = {}; Object.keys(M).forEach(k => { dong[d[0]][k] = M[k] + so; }); } else if (!d && T.length > 1 && cot(T[0][0]) === B) la.push([String(T[0][1]).trim(), T.slice(1).map(q => String(q[1]).trim()).join(", ")]); });
  return Object.keys(dong).length > 5 ? { x, o, tin, dong, la, S } : null;
}

/* ───────── đọc phiếu đã điền ───────── */
/* 4,4 · "4.4 m" · "440 cm" · "3m67" · 440 (gõ theo xăng ti mét) ⇒ mét; hai số trong một ô, chữ, số quá lớn ⇒ NaN để báo người dùng */
export function met(v, max = 80) {
  if (v === "" || v == null) return null; if (typeof v !== "number") { const s = nz(v).replace(/,/g, ".").trim(), a = s.match(/^(\d+)\s*m\s*(\d{1,2})$/), b = s.match(/^(\d+(?:\.\d+)?)\s*(mm|cm|m|met)?$/); if (a) v = +a[1] + +a[2] / (a[2].length > 1 ? 100 : 10); else if (b) v = +b[1] * (b[2] === "cm" ? .01 : b[2] === "mm" ? .001 : 1); else return NaN; }
  if (v > max && v < 1000) v /= 100; return v > 0 && v <= max ? Math.round(v * 100) / 100 : NaN;
}
const soN = v => { if (v === "" || v == null) return null; const n = typeof v === "number" ? v : +(String(v).match(/\d+/) || [NaN])[0]; return n >= 0 && n < 5000 ? Math.round(n) : NaN; };
const coK = v => { if (v === "" || v == null) return ""; const s = gon(v); return /^(khong|ko|k|no|n|0|false)\b/.test(s) ? "k" : /^(co|yes|y|x|1|true|ok)\b/.test(s) || /[✓✔☑]/.test(String(v)) ? "c" : ""; };
export async function doc(buf) {
  if (typeof DecompressionStream === "undefined") throw new Error("Trình duyệt này đã cũ, chưa đọc được file Excel. Mở app bằng Chrome, Edge hoặc Safari mới.");
  const Z = await moZip(buf), S = await chung(Z); let P = null; for (const t of await trang(Z)) { P = await doTim(Z, t, S); if (P) break; } if (!P) throw new Error("Không tìm thấy bảng hạng mục. Chọn đúng file phiếu bố trí đã tải từ app.");
  const g = a => { const c = a && P.o.get(a); return c ? giaTri(c, S) : ""; }, R = { tin: {}, dong: {}, loi: [], ghi: [] };
  Object.keys(P.tin).forEach(k => { const v = g(P.tin[k]); R.tin[k] = String(v).trim(); });
  DONG.filter(Array.isArray).forEach(([k, ten, cotO]) => { const D = P.dong[k]; if (!D) return; const o = {}, note = String(g(D.g)).trim(); if (note) R.ghi.push([ten, note]); const c = cotO.includes("c") ? coK(g(D.c)) : ""; if (cotO.includes("c") && !c && g(D.c) !== "") R.loi.push(`${ten}: cột Có / Không ghi “${g(D.c)}”`); o.c = c;
    [["n", "số lượng"], ["w", "rộng"], ["d", "sâu"], ["h", "cao"]].forEach(([f, chu]) => { if (!cotO.includes(f)) return; const v = g(D[f]), x = f === "n" ? soN(v) : met(v); if (x == null) return; if (isNaN(x)) R.loi.push(`${ten}: ${chu} ghi “${v}”`); else o[f] = x; });
    if (cotO.includes("v")) { const s = gon(g(D.v)); if (s) o.v = laTuong(k) ? (/phai/.test(s) ? "p" : /trai/.test(s) ? "t" : /cuoi|sau/.test(s) ? "s" : /san khau|truoc/.test(s) && k !== "sanh" ? "d" : "") : /sanh|ngoai/.test(s) ? "s" : /hoi truong|phong|trong/.test(s) ? "p" : ""; }
    if (k[0] === "#") { if (o.c || o.n != null) R.ghi.push([ten, (o.c === "k" ? "Không" : "Có") + (o.n ? ", " + o.n : "")]); } else R.dong[k] = o; });
  /* đã ghi số chỗ ở một kiểu xếp ⇒ kiểu để trống trong cùng nhóm nghĩa là không dùng */
  ["", "2"].forEach(b => { const L = ["rap", "lop", "u", "nhom"].map(k => R.dong[k + b]).filter(Boolean); if (L.some(q => q.c !== "k" && q.n > 0)) L.forEach(q => { if (!q.c && q.n == null) q.c = "k"; }); });
  /* ghi chú kỹ thuật: gộp phần Có / Không với phần chữ của cùng một dòng */
  R.ghi = R.ghi.reduce((a, q) => { const c = a.find(x => x[0] === q[0]); if (c) c[1] = q[1] + ". " + c[1]; else a.push(q.slice()); return a; }, []); P.la.forEach(q => R.ghi.push(q)); R.ghi = TIN.filter(t => !t[2] && R.tin[t[0]]).map(t => [t[1], R.tin[t[0]]]).concat(R.ghi); return R;
}

/* ───────── điền sẵn vào mẫu ───────── tin:{ten,ngay,khach,noi} · dong:{mã:{c,n,w,d,h,v,g}} · anh: { b: Uint8Array PNG, w, h } */
export async function ghi(mau, { tin = {}, dong = {}, anh = null, chuAnh = "" }) {
  const Z = await moZip(mau), S = await chung(Z), T = await trang(Z); let P = null, duong = ""; for (const t of T) { P = await doTim(Z, t, S); if (P) { duong = t; break; } } if (!P) throw new Error("Mẫu phiếu bị thiếu bảng hạng mục.");
  const NS = P.x.documentElement.namespaceURI, moi = new Map(), dat = (X, o, a, v) => { const c = o.get(a); if (!c) return; while (c.firstChild) c.removeChild(c.firstChild); if (v === "" || v == null) { c.removeAttribute("t"); return; } if (typeof v === "number") { c.removeAttribute("t"); const n = X.createElementNS(NS, "v"); n.textContent = String(v); c.append(n); } else { c.setAttribute("t", "inlineStr"); const i = X.createElementNS(NS, "is"), t = X.createElementNS(NS, "t"); t.setAttribute("xml:space", "preserve"); t.textContent = v; i.append(t); c.append(i); } };
  Object.keys(tin).forEach(k => { if (P.tin[k]) dat(P.x, P.o, P.tin[k], tin[k]); });
  DONG.filter(Array.isArray).forEach(([k, , cotO]) => { const D = P.dong[k], q = dong[k]; if (!D || !q) return; if (cotO.includes("c")) dat(P.x, P.o, D.c, q.c === "c" ? "Có" : q.c === "k" ? "Không" : ""); ["n", "w", "d", "h"].forEach(f => { if (cotO.includes(f)) dat(P.x, P.o, D[f], q[f] == null ? "" : q[f]); }); if (cotO.includes("v")) dat(P.x, P.o, D.v, (laTuong(k) ? TENT : TENV)[q.v] || ""); if (q.g) dat(P.x, P.o, D.g, q.g); });
  const xml = x => u8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + new XMLSerializer().serializeToString(x.documentElement)); moi.set(duong, xml(P.x));
  if (anh || chuAnh) for (const t of T) { if (t === duong) continue; const x = await layXml(Z, t), rel = await layXml(Z, t.replace(/([^/]+)$/, "_rels/$1.rels")), o = new Map(); the(x, "c").forEach(c => o.set(c.getAttribute("r"), c)); const oC = the(x, "c").find(c => /^so do mau/.test(gon(giaTri(c, S)))); if (oC && chuAnh) { dat(x, o, oC.getAttribute("r"), chuAnh); moi.set(t, xml(x)); }
    const g = (p, q) => { const L = (p.replace(/[^/]+$/, "") + q).split("/"), K = []; L.forEach(s => { if (s === "..") K.pop(); else if (s !== ".") K.push(s); }); return q[0] === "/" ? q.slice(1) : K.join("/"); }, dr = rel && the(rel, "Relationship").find(r => /\/drawing$/.test(r.getAttribute("Type"))); if (!anh || !dr) continue;
    const dd = g(t, dr.getAttribute("Target")), dx = await layXml(Z, dd), rr = await layXml(Z, dd.replace(/([^/]+)$/, "_rels/$1.rels")), neo = Array.from(dx.documentElement.children).filter(n => the(n, "pic").length).pop(); if (!neo) continue; const id = the(neo, "blip")[0].getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "embed"), im = the(rr, "Relationship").find(r => r.getAttribute("Id") === id); moi.set(g(dd, im.getAttribute("Target")), anh.b);
    the(neo, "ext").filter(e => e.getAttribute("cx")).forEach(e => { e.setAttribute("cy", String(Math.round(+e.getAttribute("cx") * anh.h / anh.w))); }); moi.set(dd, xml(dx)); }
  const L = []; for (const t of Z.keys()) L.push([t, moi.get(t) || await lay(Z, t)]); return dongZip(L);
}
