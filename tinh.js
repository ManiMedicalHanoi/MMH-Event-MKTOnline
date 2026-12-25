/* Sự kiện MKT — NGƯỜI ĐỨNG YÊN trong phòng (v9.0): nhân viên MANI được chọn trong bố trí và đại diện nhà phân phối ở bàn của họ. Không có khách, không cử động.
   Cùng bộ nhân vật với phần Chạy thử (nguoi.js), chỉ tải những người cần. */
import * as T from "./lib3/three.module.min.js";
import { napNguoi, damNguoi } from "./nguoi.js";
export const bd0 = x => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
/* đồng phục nhà phân phối: [tên, áo, quần] */
export const DONGPHUC = [[/nam ?dung/, "#f2b40c", "#15171a"], [/meci/, "#2f6fb3", "#1b1f25"], [/\bspi\b|s\.p\.i/, "#2e8b6f", "#1f2529"], [/viet ?thai/, "#b5442e", "#22262b"]];
export const mauNPP = t => { const q = DONGPHUC.find(x => x[0].test(bd0(t))); return q ? [q[1], q[2]] : null; };
const KHAC = ["#5b9bc8", "#7a6bb0", "#c27a2c", "#4f8f8a"], h1 = (i, k) => { const x = Math.sin(i * 91.7 + k * 37.3) * 43758.5453; return x - Math.floor(x); };
/* L: [{ x, z, y, r (rad), vai: "mmh" | "npp" | "bcv", vt, ao, quan, ngoi }] */
export async function dungTinh(L, nho) {
  const dem = {}, lan = (k, A) => A[(dem[k] = (dem[k] == null ? -1 : dem[k]) + 1) % A.length], MN = ["m1", "m2", "m3"], MF = nho ? ["f1", "f3"] : ["f1", "f3", "f2", "f4"], khac = {};
  const VE = L.map((a, i) => { let l, ao = null, quan = null, ten = 0, kinh = h1(i, 1) < .3 ? 1 : 0; if (a.vai === "npp") { [ao, quan] = a.ao ? [a.ao, a.quan || "#1b1f25"] : mauNPP(a.vt) || [khac[a.vt] = khac[a.vt] || lan("kh", KHAC), "#1b1f25"]; l = lan("np", ["m6", "f5", "m5", "f9"]); } else if (a.vai === "bcv") { l = "m4"; } else { ten = 1; const f = /Check-in|Đón khách|MC|Quà tặng|Tea/.test(a.vt) ? 1 : /Kỹ thuật|Chụp ảnh/.test(a.vt) ? 0 : i % 2; l = f ? lan("mf", MF) : lan("mn", MN); } return { loai: l, ao, quan, kinh, ten, da: .93 + h1(i, 2) * .1 }; });
  const kho = await napNguoi(VE.map(q => q.loai), nho), D = damNguoi(kho, VE, { muc: nho ? 1 : 0, gan: 0, xa: 0 }), DANG = ["nghi", "dung", "dung2", "tho"];
  L.forEach((a, i) => { const nu = VE[i].loai[0] === "f"; D.dang(i, [{ ten: a.ngoi ? "ban" : DANG[Math.floor(h1(i, 4) * DANG.length)], s: 2 + h1(i, 3) * 40 }]); D.tinh(); D.mo(i, 1); D.dat(a.x, a.y || 0, a.z, a.r, (nu ? .915 : .945) * (.965 + h1(i, 5) * .06), .94 + h1(i, 6) * .06); });
  D.ghi({ position: new T.Vector3(0, 2, 0), fov: 30 }, 1e6); return { G: D.G, dong: () => D.xoa(), so: L.length };
}
