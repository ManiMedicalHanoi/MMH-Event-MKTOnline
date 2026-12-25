#!/usr/bin/env python3
"""Dựng danh mục sản phẩm trưng bày (san-pham.js + img/sp/*.webp) cho màn 3D.
Nguồn: kho CÔNG KHAI MMH-Wikipedia (prodx.js, img/p/) và ảnh Manipler công khai của Training Hub. Không giá, không số liệu nội bộ.
  python3 tools/san-pham.py ../MMH-Wikipedia <thư mục có m3.png m4.png m5.png (Manipler DSX, AZ, S-2)>
Muốn thêm sản phẩm: thêm vào prodx.js của Wikipedia rồi thêm 1 dòng ở DS."""
import json, os, subprocess, sys
from PIL import Image
WIKI, MAN = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else "")
R = os.path.join(os.path.dirname(__file__), "..")
P = json.loads(subprocess.run(["node", "-e", "global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.MW_PROD))", os.path.abspath(os.path.join(WIKI, "prodx.js"))], capture_output=True, text=True, check=True).stdout)
# khóa, tên hiển thị, nhóm, từ nhận ra trong tên sự kiện / checklist / sản phẩm, đầu tên mẫu trong kho standee, ảnh chọn tay (đầu tiên = ảnh đại diện)
DS = [
 ("jizai", "Trâm máy JIZAI", "Nha khoa", r"jizai", "jizai", ["jizai-fan", "jizai-5", "p-jizai"]),
 ("tram", "Trâm tay", "Nha khoa", r"tram tay|k.?files?\b|h.?files?\b|d.?finder|reamer", "tram", ["hd-fan", "handfiles", "p-kfile"]),
 ("dia", "Mũi khoan kim cương DIA-BURS", "Nha khoa", r"dia.?bur|kim cuong|mui khoan(?!.*(carbide|ipr|mai ke))", "dia", ["dia-row", "dia-hero", "dia-grit"]),
 ("carbide", "Mũi khoan Carbide", "Nha khoa", r"carbide|\b1559", "1559l", ["carbide", "t-1559"]),
 ("ipr", "Mũi khoan mài kẽ IPR-01EF", "Nha khoa", r"\bipr\b|mai ke", "ipr", ["t-ipr"]),
 ("comp", "Composite MANIFill", "Nha khoa", r"composite|\bcom\b|manifill|tram rang|bulk|\bflow", "composite", ["mmg-bulk", "mmg-nano", "mmg-hybrid", "mmg-flowv"]),
 ("bond", "Keo dán Mani Bond", "Nha khoa", r"\bbond\b|manibond|keo dan", "bond", ["mmg-bond"]),
 ("shine", "Bộ tẩy trắng MANIShine", "Nha khoa", r"bleach|shine|tay trang|whitening", "bleaching", ["mmg-shine"]),
 ("chink", "Chỉ khâu nha khoa", "Nha khoa", r"chi (khau )?nha|dental suture|chi khau nha", "chi nha khoa", ["dsutures", "t-dsuture"]),
 ("dao", "Dao phẫu thuật nhãn khoa", "Nhãn khoa", r"\bdao\b|knife|phaco", "dao nhan khoa", ["p-msl-full", "knife-fan", "p-mst", "p-mcu"]),
 ("chi", "Chỉ khâu nhãn khoa", "Nhãn khoa", r"chi (khau )?nhan khoa|ophthalmic suture", "chi nhan khoa", ["s-nylon", "s-pga", "s-pp"]),
 ("trocar", "Trocar Kit", "Nhãn khoa", r"trocar", "trocar", ["trocar-3", "t-trocar"]),
 ("kvp", "Kìm vi phẫu", "Nhãn khoa", r"forcep|kim vi phau", "kim vi phau", ["p-forceps", "forceps-wide", "forceps-tips"]),
 ("moc", "Móc mở vùng bè", "Nhãn khoa", r"\bhook\b|moc mo", "moc mo vung be", ["p-hook", "hook-tip"]),
 ("manipler", "Kìm đính da Manipler", "Ngoại khoa", r"manipler|dinh da|ghim da", "manipler", ["m4", "m3", "m5"]),
]
MNP = {"tag": "Kìm đính da dùng một lần, đóng vết mổ trên da bằng ghim thép không gỉ", "facts": [["3 dòng", "AZ · DSX · S-2"], ["35 hoặc 15 ghim", "nạp sẵn, ghim bản rộng"], ["6,9 × 4,0 mm · 6,9 × 4,2 mm", "kích thước ghim bản rộng theo dòng"], ["6 nấc", "khoá bánh cóc của Manipler DSX"]], "line": [["Manipler DSX", "Kiểu tay nắm, khoá bánh cóc 6 nấc, 35 ghim"], ["Manipler AZ", "Kiểu tay nắm, thiết kế gọn, 35 ghim"], ["Manipler S-2", "Kiểu bóp gọng, 35 hoặc 15 ghim, quan sát rõ mép vết thương"]]}
OUT, tong = [], 0
def anh(ten):
    global tong
    for c in ([os.path.join(MAN, ten + ".png")] if MAN else []) + [os.path.join(WIKI, "img/p", ten + e) for e in (".webp", ".png", ".jpg")]:
        if os.path.exists(c):
            im = Image.open(c).convert("RGBA"); bb = im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox(); im = im.crop(bb) if bb else im
            im.thumbnail((760, 560), Image.LANCZOS); nen = Image.new("RGB", im.size, "#fff"); nen.paste(im, (0, 0), im); d = os.path.join(R, "img/sp", ten + ".webp"); nen.save(d, "WEBP", quality=82, method=6); tong += os.path.getsize(d); return "img/sp/" + ten + ".webp"
    print("thiếu ảnh", ten); return None
for k, n, g, re_, kho, L in DS:
    p = MNP if k == "manipler" else P[k]
    OUT.append({"k": k, "n": n, "g": g, "re": re_, "kho": kho, "t": p["tag"], "x": p["facts"], "l": [[q[0], q[1]] for q in p["line"]][:8], "img": [a for a in map(anh, L) if a], "w": "" if k == "manipler" else ("#/mat/sp/" if g == "Nhãn khoa" else "#/rhm/sp/") + k})
open(os.path.join(R, "san-pham.js"), "w", encoding="utf8").write("/* Danh mục sản phẩm trưng bày (v8.0): tên, ảnh, thông số, dòng sản phẩm. Sinh bằng tools/san-pham.py từ dữ liệu công khai của MMH Wikipedia, không sửa tay. */\nwindow.EH_SP = " + json.dumps(OUT, ensure_ascii=False, separators=(",", ":")) + ";\n")
print(len(OUT), "sản phẩm,", tong // 1024, "KB ảnh")
