# Digital Central Highlands – Tây Nguyên số

> Nền tảng web giúp mọi người khám phá, trải nghiệm và học hỏi di sản văn hoá Tây Nguyên (Việt Nam) theo cách trực quan và tương tác.

🌐 **Website:** https://dch.pedu.vn

---

## Mục lục

1. [Giới thiệu](#1-giới-thiệu)
2. [Lý do thực hiện](#2-lý-do-thực-hiện)
3. [Mục tiêu](#3-mục-tiêu)
4. [Đối tượng hướng đến](#4-đối-tượng-hướng-đến)
5. [Tính năng nổi bật](#5-tính-năng-nổi-bật)
6. [Công nghệ](#6-công-nghệ)
7. [Cài đặt và chạy dự án](#7-cài-đặt-và-chạy-dự-án)
8. [Cấu trúc thư mục](#8-cấu-trúc-thư-mục)
9. [Lộ trình phát triển](#9-lộ-trình-phát-triển)
10. [Đóng góp](#10-đóng-góp)
11. [Bản quyền và nguồn tư liệu](#11-bản-quyền-và-nguồn-tư-liệu)
12. [Liên hệ](#12-liên-hệ)

---

## 1. Giới thiệu

**Digital Central Highlands (Tây Nguyên số)** là website đưa các giá trị văn hoá, di sản của vùng đất Tây Nguyên lên không gian số. Người dùng có thể xem bản đồ văn hoá, tham quan địa điểm với góc nhìn 360°, tìm hiểu hiện vật, âm nhạc, nhạc cụ, nghệ thuật diễn xướng, chơi trò chơi tương tác và học tiếng Anh qua nội dung văn hoá bản địa.

## 2. Lý do thực hiện

- Việc tiếp cận và trải nghiệm văn hoá Tây Nguyên trên nền tảng số còn hạn chế, nhất là với thế hệ trẻ và du khách.
- Nhu cầu tìm hiểu văn hoá bản địa gắn với trải nghiệm và học tập ngày càng đa dạng.
- Các giá trị văn hoá, di sản Tây Nguyên chưa được khai thác và quảng bá rộng rãi trên internet.
- Các hình thức tiếp cận hiện nay còn thiếu tính trực quan và khả năng tương tác.

## 3. Mục tiêu

- Xây dựng nền tảng web để người xem khám phá và trải nghiệm di sản Tây Nguyên.
- Đổi mới cách tiếp cận văn hoá thông qua website.
- Đưa giá trị di sản đến gần hơn với cộng đồng.
- Phát triển năng lực số và ngoại ngữ cho người dùng.

## 4. Đối tượng hướng đến

| Nhóm | Nhu cầu chính |
|---|---|
| Học sinh, sinh viên | Học tập, tra cứu, ngoại ngữ |
| Người yêu văn hoá | Khám phá hiện vật, âm nhạc, diễn xướng |
| Du khách trong nước | Tìm hiểu trước chuyến đi |
| Du khách quốc tế | Tiếp cận văn hoá qua nội dung tiếng Anh |

## 5. Tính năng nổi bật

| Tính năng | Mô tả |
|---|---|
| 🗺️ Bản đồ số | Bản đồ không gian văn hoá Tây Nguyên |
| 🔭 Tham quan 360° | Xem các địa điểm với góc nhìn toàn cảnh |
| 🧊 Mô hình 3D | Xoay và khám phá mô hình số của di sản Tây Nguyên |
| 🏺 Hiện vật | Thư viện hình ảnh hiện vật |
| 🎵 Âm nhạc và nhạc cụ | Nghe và tìm hiểu nhạc cụ, nghệ thuật diễn xướng |
| 🎮 Trò chơi tương tác | Học mà chơi, chơi mà học |
| 🇬🇧 Học tiếng Anh | Học qua nội dung văn hoá bản địa |

Mô hình 3D được phát hiện tự động từ `media/3D_models` (kể cả thư mục con); trình xem hỗ trợ `.glb`, `.gltf`, `.dae` và `.stl`. Với `.gltf` hoặc `.dae`, hãy giữ các tệp phụ thuộc như texture bên cạnh mô hình. Ảnh đại diện WebP đặt cạnh mô hình, thêm `.webp` vào tên tệp (ví dụ `model.glb.webp`); nếu chưa có ảnh, trang dùng hình thay thế.

## 6. Công nghệ

- **Backend:** Node.js LTS + TypeScript, Next.js (App Router) — API routes trong cùng codebase
- **Frontend:** React 19 + Tailwind CSS
- **Bản đồ / 360°:** MapLibre GL JS + dữ liệu OpenStreetMap (PMTiles tự host); Photo Sphere Viewer
- **Âm thanh / Trò chơi:** Howler.js; React + Canvas (Phaser nếu cần)
- **Cơ sở dữ liệu:** PostgreSQL 16 + PostGIS, ORM Prisma
- **Triển khai:** Cloudflare Tunnel → LXC Ubuntu 26.04 chạy bằng systemd (Nginx reverse proxy dự kiến bổ sung)

## 7. Cài đặt và chạy dự án

**Yêu cầu:** Node.js phiên bản LTS trở lên, npm.

```bash
# 1. Tải mã nguồn
git clone <URL-repository>
cd <ten-thu-muc>

# 2. Cài thư viện
npm install

# 3. Tạo file cấu hình
cp .env.example .env

# 4. Chạy môi trường phát triển
npm run dev
```

Mở trình duyệt tại `http://localhost:3000` .

## 8. Cấu trúc thư mục

_(Cập nhật theo dự án thực tế)_

```
.
├── src/app/           # Mã nguồn Next.js (App Router): layout, trang, giao diện
├── prisma/
│   └── schema.prisma  # Mô hình dữ liệu
├── public/            # Tài nguyên tĩnh (ảnh, âm thanh, 360°)
├── deploy/            # Cấu hình triển khai (systemd unit)
├── deploy.sh          # Script triển khai lên LXC
├── .env.example       # Mẫu biến môi trường
├── package.json
├── README.md
```

## 9. Lộ trình phát triển

- [x] Bản đồ số văn hoá Tây Nguyên
- [x] Tham quan 360°
- [x] Hiện vật, âm nhạc, nhạc cụ, diễn xướng
- [ ] Hỗ trợ đa ngôn ngữ đầy đủ (Việt – Anh, có thể thêm tiếng dân tộc)
- [ ] Tối ưu cho điện thoại và kết nối chậm
- [ ] Tuân thủ chuẩn truy cập web (WCAG)
- [ ] Theo dõi tiến độ học và huy hiệu cho người học

## 10. Đóng góp

1. Fork repository và tạo nhánh mới: `git checkout -b feature/ten-tinh-nang`
2. Commit thay đổi với thông điệp rõ ràng
3. Mở Pull Request mô tả nội dung thay đổi

Đóng góp nội dung (tư liệu, bản dịch, hiệu đính) cũng rất được hoan nghênh.

## 11. Bản quyền và nguồn tư liệu

- Giấy phép mã nguồn: _MIT_
- Hình ảnh, âm thanh, hiện vật: ghi rõ nguồn, chủ sở hữu và sự đồng ý của cộng đồng, nghệ nhân liên quan.
- Tôn trọng văn hoá bản địa: nội dung cần được kiểm chứng với chuyên gia, người nắm giữ di sản.

## 12. Liên hệ

- Các tác giả thực hiện: Phan Công Thành, Phan Huyền Trang, Nguyễn Khắc Thắng, Rmah Thiện, Nguyễn Mẫn Nghi (Khoa Lịch sử, Trường ĐH Sư phạm – ĐH Huế)
- Email: phancongthanh01022007@gmail.com
- Cố vấn: thầy Nguyễn Đăng Minh Phúc & cô Lê Thị Quí Đức
- Website: https://dch.pedu.vn
