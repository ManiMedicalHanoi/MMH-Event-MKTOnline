# Bộ dựng nhân vật 3D

Chỉ dùng khi muốn đổi mặt, trang phục hoặc thêm loại người; app không cần các tệp này.

Nguồn: [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), giấy phép MIT (bản quyền Microsoft, xem `nguoi/LICENSE`). Khi dùng lại phải giữ tệp giấy phép.

1. Tải kho Rocketbox vào `src/` (chỉ cần thư mục của các mẫu ghi trong `dung.py` ▸ `BO` và `Assets/Animations`).
2. Môi trường Python có `bpy`, `numpy`, `scipy`, `Pillow`, `meshoptimizer`.
   Tạo `fbx.txt`: mỗi dòng một đường dẫn tới tệp FBX của mẫu cần dùng.
3. `python raw.py` đọc tệp FBX ⇒ dữ liệu thô · `python dung.py [mã]` pha mặt, tóc, trang phục, gắn logo ⇒ `ra/` · `python goi.py <thư mục nguoi> [mã]` nén hình, ảnh, ba mức chi tiết.
4. `python cd.py` đọc cử động ⇒ `an/` · `python dong.py <thư mục nguoi>` cắt vòng lặp, ghi `dong.bin` và mục `dong` trong `nguoi.json`.
5. Tăng `VER` trong `nguoi.js` và tên bộ nhớ `NG` trong `sw.js` để máy người dùng tải bản mới.

Mã loại: m1 đến m3, f1 đến f4 = nhân viên MMH (vest đen) · m4 = thầy hướng dẫn lớn tuổi · m5 đến m10, f5 đến f10 = khách, nhà phân phối, khách sạn, media (đổi màu áo quần lúc chạy).
