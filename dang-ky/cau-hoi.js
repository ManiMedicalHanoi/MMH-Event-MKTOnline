/* Bộ câu hỏi của trang đăng ký sự kiện chung (dang-ky/index.html). Giữ nội dung các form tuyển sinh đang dùng, xếp lại theo phần và thứ tự cố định.
   Khoá k_* ứng với cột trong file Data đăng ký (MKT_EventHubGhiDanh.gs ▸ EHX_CUOI). Câu không có cột riêng dồn vào k_kh ("Câu trả lời khác"). */
window.DK_HOI = (function () {
  var QD = ["Quảng cáo", "Thông tin sản phẩm", "Xem video giới thiệu sản phẩm", "Sau khi dùng thử", "Được giới thiệu", "Đã dùng ở trường đại học", "Chứng minh lâm sàng", "Khuyến nghị của đại lý", "Mạng xã hội, trang web, tạp chí"],
    CA = ["Dưới 10 ca", "10 đến 15 ca", "16 đến 20 ca", "Trên 20 ca"],
    CP = ["MANI", "3M", "Tokuyama", "Shofu", "Spident", "GC", "Denfil", "Ivoclar Vivadent", "B&E Korea", "Vericom", "Metabiomed"],
    TR = ["MANI JIZAI", "Dentsply", "Rogin", "Coxo", "FKG", "Neolix"], KD = "Tôi không sử dụng";
  return {
    cd: ["Bác sĩ RHM chính quy", "Bác sĩ định hướng RHM đã có chứng chỉ hành nghề", "Bác sĩ RHM cơ bản", "Học viên CH, CKI, CKII RHM", "Học viên sau đại học", "Giảng viên, giảng viên kiêm nhiệm"],
    cm: ["Nha khoa tổng quát", "Nội nha", "Nha chu", "Phục hình", "Chỉnh nha", "Cấy ghép", "Phẫu thuật nha khoa", "Ngoại răng hàm mặt", "Nha khoa trẻ em", "Kỹ thuật viên nha khoa", "Điều dưỡng", "Sinh viên nha khoa"],
    tinh: ["Hà Nội", "TP. Hồ Chí Minh", "Hải Phòng", "Đà Nẵng", "Huế", "Cần Thơ", "An Giang", "Bắc Ninh", "Cà Mau", "Cao Bằng", "Đắk Lắk", "Điện Biên", "Đồng Nai", "Đồng Tháp", "Gia Lai", "Hà Tĩnh", "Hưng Yên", "Khánh Hòa", "Lai Châu", "Lạng Sơn", "Lào Cai", "Lâm Đồng", "Nghệ An", "Ninh Bình", "Phú Thọ", "Quảng Ngãi", "Quảng Ninh", "Quảng Trị", "Sơn La", "Tây Ninh", "Thái Nguyên", "Thanh Hóa", "Tuyên Quang", "Vĩnh Long"],
    KD: KD,
    /* trang Facebook mời theo dõi ở trang cảm ơn, theo chuyên khoa của sự kiện. GIỐNG NS.FB (mmh-backend ▸ survey ▸ MMH_SurveyNative.gs) */
    fb: { rhm: { ten: "MANI Dental", u: "https://www.facebook.com/share/1GQTtanSu9/" }, mat: { ten: "MANI Ophthalmic", u: "https://www.facebook.com/share/1KCCXDVW8x/" } },
    /* t: 1 = chọn một, n = chọn nhiều; kh = có ô Khác; hoi = chỉ hỏi khi có dùng sản phẩm; toi = chọn tối đa */
    ks: {
      composite: { ten: "Composite", L: [
        { k: "k_ca", t: "1", q: "Trung bình mỗi tuần Anh/Chị thực hiện bao nhiêu ca phục hình?", c: CA },
        { k: "k_sp", t: "1", q: "Anh/Chị chủ yếu dùng composite nào khi trám răng hằng ngày?", c: CP.concat([KD]), kh: 1 },
        { k: "k_sp2", t: "n", q: "Ngoài ra Anh/Chị còn dùng composite nào khác?", c: CP.concat(["Không dùng loại khác"]), kh: 1, hoi: 1 },
        { k: "k_hl", t: "n", q: "Điều gì khiến Anh/Chị hài lòng với composite đang dùng?", c: ["Giá thành hợp lý", "Màu sắc tự nhiên", "Tiết kiệm thời gian", "Kỹ thuật đơn giản", "Kiểm soát chất lượng"], kh: 1, hoi: 1 },
        { k: "k_chl", t: "n", q: "Điều gì khiến Anh/Chị chưa hài lòng với composite đang dùng?", c: ["Tốn thời gian", "Ê buốt sau trám", "Màu sắc chưa đẹp", "Bong miếng trám", "Khó thao tác", "Chi phí cao", "Tôi hài lòng"], kh: 1, hoi: 1 },
        { k: "k_qd", t: "n", q: "Điều gì ảnh hưởng đến quyết định của Anh/Chị khi mua composite?", c: QD, kh: 1 }] },
      tram: { ten: "Trâm máy", L: [
        { k: "k_ca", t: "1", q: "Trung bình mỗi tuần Anh/Chị thực hiện bao nhiêu ca nội nha?", c: CA },
        { k: "k_sp", t: "1", q: "Anh/Chị chủ yếu dùng hệ thống trâm máy nào?", c: TR.concat([KD]), kh: 1 },
        { k: "k_sp2", t: "n", q: "Ngoài ra Anh/Chị còn dùng hệ thống trâm máy nào khác?", c: TR.concat(["Không dùng loại khác"]), kh: 1, hoi: 1 },
        { k: "k_hl", t: "n", q: "Điều gì khiến Anh/Chị hài lòng với hệ thống trâm máy đang dùng?", c: ["Chất lượng", "Giá thành", "Uy tín thương hiệu", "Độ bền", "Khả năng cắt", "Độ linh hoạt", "Quy trình đơn giản", "Đa dạng kích cỡ"], kh: 1, hoi: 1 },
        { k: "k_chl", t: "n", q: "Điều gì khiến Anh/Chị chưa hài lòng với hệ thống trâm máy đang dùng?", c: ["Chất lượng", "Giá thành", "Khả năng cắt", "Không bền", "Không linh hoạt", "Quy trình phức tạp", "Ít kích cỡ", "Tôi hài lòng"], kh: 1, hoi: 1 },
        { k: "k_qd", t: "n", q: "Điều gì ảnh hưởng đến quyết định của Anh/Chị khi mua trâm máy?", c: QD, kh: 1 }] },
      khoan: { ten: "Mũi khoan cắt răng", L: [
        { k: "k_ca", t: "1", q: "Trung bình mỗi tháng Anh/Chị thực hiện bao nhiêu ca nhổ răng khôn, răng ngầm?", c: ["Dưới 5 ca", "5 đến 15 ca", "16 đến 30 ca", "Trên 30 ca"] },
        { k: "k_kh", n: "Tỷ lệ ca phải chia cắt răng", t: "1", q: "Trong các ca đó, khoảng bao nhiêu phần trăm phải chia cắt răng bằng mũi khoan?", c: ["Dưới 25%", "25% đến 50%", "51% đến 75%", "Trên 75%"] },
        { k: "k_sp", t: "n", q: "Anh/Chị đang dùng loại mũi khoan nào để chia cắt răng ngầm?", c: ["Mũi Zekrya cán dài", "Mũi khoan carbide thông thường", "Mũi khoan kim cương", "Mũi khoan phẫu thuật cán dài", KD], kh: 1 },
        { k: "k_sp2", t: "n", q: "Mũi khoan đang dùng là của hãng nào?", c: ["MANI", "Dentsply Sirona", "Komet", "Meisinger", "NTI", "Kerr", "Không rõ hãng"], kh: 1, hoi: 1 },
        { k: "k_kh", n: "Tay khoan", t: "n", q: "Anh/Chị dùng tay khoan nào khi chia cắt răng ngầm?", c: ["Tay khoan nhanh", "Tay khoan phẫu thuật thẳng", "Tay khoan khuỷu tăng tốc (dùng với Micromotor)"], kh: 1, hoi: 1 },
        { k: "k_chl", t: "n", toi: 2, q: "Khó khăn Anh/Chị gặp nhiều nhất khi chia cắt răng ngầm là gì?", c: ["Mũi khoan bị gãy trong lúc thao tác", "Mũi khoan nhanh cùn, cắt chậm dần", "Rung nhiều, khó kiểm soát đường cắt", "Vướng hoặc gây tổn thương mô mềm", "Thủ thuật kéo dài, bệnh nhân mệt"], kh: 1, hoi: 1 }] },
      tay: { ten: "Tẩy trắng răng", L: [
        { k: "k_ca", t: "1", q: "Trung bình mỗi tháng Anh/Chị thực hiện bao nhiêu ca tẩy trắng răng?", c: ["Dưới 5 ca", "5 đến 10 ca", "11 đến 15 ca", "Trên 15 ca"] },
        { k: "k_sp", t: "n", q: "Anh/Chị chủ yếu dùng sản phẩm tẩy trắng nào?", c: ["MANI Bleach'N Shine", "Pola Office (SDI)", "Whiteness HP Maxx", "Opalescence", KD], kh: 1 },
        { k: "k_qd", t: "n", q: "Điều gì dẫn đến quyết định chọn một sản phẩm tẩy trắng?", c: ["Giá thành", "Uy tín thương hiệu", "Hiệu quả", "An toàn", "Dễ sử dụng"], kh: 1 },
        { k: "k_kh", n: "Yếu tố quan trọng nhất", t: "n", q: "Khi dùng sản phẩm tẩy trắng, yếu tố nào quan trọng nhất với Anh/Chị?", c: ["Hiệu quả tẩy trắng", "Độ bền màu", "Sự thoải mái của bệnh nhân", "Thời gian điều trị", "Ít ê buốt trong và sau điều trị"], kh: 1 },
        { k: "k_sp2", t: "n", q: "Anh/Chị thường dùng dam nào khi tẩy trắng răng?", c: ["DSP Dam", "OpalDam, OpalDam Green (Ultradent)", "Top Dam (FGM)", "Gingival Barrier (SDI)", "BlueSeal (Beyond)", "Dental Soft Dam (Prime)", "Dentto-Dam (Mediclus)", "BlockDam (B&E)"], kh: 1, hoi: 1 }] }
    }
  };
})();
/* mã QR chuyển khoản theo chuẩn VietQR (NAPAS): ngân hàng, số tài khoản, số tiền, nội dung */
window.VIETQR = (function () {
  var NH = [["970436", "Vietcombank"], ["970415", "VietinBank"], ["970418", "BIDV"], ["970405", "Agribank"], ["970422", "MB Bank"], ["970407", "Techcombank"], ["970416", "ACB"], ["970432", "VPBank"], ["970423", "TPBank"], ["970403", "Sacombank"], ["970437", "HDBank"], ["970441", "VIB"], ["970443", "SHB"], ["970426", "MSB"], ["970440", "SeABank"], ["970448", "OCB"], ["970431", "Eximbank"], ["970449", "LPBank"]];
  function o(id, v) { v = String(v); return id + ("0" + v.length).slice(-2) + v; }
  function crc(s) { var c = 0xffff; for (var i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (var k = 0; k < 8; k++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff; } return ("000" + c.toString(16).toUpperCase()).slice(-4); }
  function gon(s, n) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/[^A-Za-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim().slice(0, n || 50).trim(); }
  function ma(nh, stk, tien, nd) { var s = o("00", "01") + o("01", tien ? "12" : "11") + o("38", o("00", "A000000727") + o("01", o("00", nh) + o("01", stk)) + o("02", "QRIBFTTA")) + o("53", "704") + (tien ? o("54", tien) : "") + o("58", "VN") + (nd ? o("62", o("08", nd)) : "") + "6304"; return s + crc(s); }
  return { NH: NH, ma: ma, crc: crc, gon: gon };
})();
