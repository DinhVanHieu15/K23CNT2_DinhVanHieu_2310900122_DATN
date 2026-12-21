# HƯỚNG DẪN TRIỂN KHAI HỆ THỐNG (DEPLOYMENT GUIDE)

> **Dự án**: UniAd AI — Website Tích Hợp Chatbot AI Tư Vấn Tuyển Sinh Đại Học  
> **Sinh viên**: Đinh Văn Hiếu (2310900122) — Lớp: K23CNT2  
> **Trường**: Trường Đại học DATNDVH  

---

## 1. PHƯƠNG ÁN 1: TRIỂN KHAI BẰNG DOCKER & DOCKER COMPOSE (PRODUCTION READY)

Phương án này đóng gói toàn bộ MySQL Server 8.0, Redis và Ứng dụng Node.js/React vào các container độc lập, tự động nạp cơ sở dữ liệu `uniad_datndvh.sql`.

### Yêu cầu môi trường
- Đã cài đặt [Docker Desktop](https://www.docker.com/products/docker-desktop/).

### Các bước thực hiện
1. Mở cửa sổ dòng lệnh tại thư mục gốc của dự án.
2. Khởi chạy toàn bộ hệ thống bằng một câu lệnh:
   ```bash
   docker-compose up -d --build
   ```
3. Docker sẽ tự động:
   - Khởi động MySQL 8.0 trên cổng `3306` và tự động thực thi script `uniad_datndvh.sql` tạo 23 bảng và dữ liệu mẫu.
   - Khởi động Redis 7 Alpine trên cổng `6379`.
   - Build ứng dụng React Vite và chạy máy chủ Express trên cổng `3000`.
4. Truy cập ứng dụng tại: `http://localhost:3000`.
5. Dừng hệ thống khi kết thúc:
   ```bash
   docker-compose down
   ```

---

## 2. PHƯƠNG ÁN 2: TRIỂN KHAI TRỰC TIẾP TRÊN HỆ ĐIỀU HÀNH (LOCAL BARE-METAL)

Phương án này phù hợp khi thực hiện lập trình hoặc bảo vệ đồ án trên laptop cá nhân chạy Windows 10/11.

### 2.1. Cấu hình Cơ sở dữ liệu MySQL Server 8.0
1. Mở **MySQL Workbench** hoặc **MySQL Command Line Client**.
2. Đăng nhập tài khoản `root` với mật khẩu `15082005@h`.
3. Mở file `uniad_datndvh.sql` và bấm nút **Execute (Ctrl + Shift + Enter)** để nạp toàn bộ 23 bảng và dữ liệu mẫu trường Đại học DATNDVH.
4. Hoặc thực thi qua PowerShell:
   ```powershell
   Get-Content .\uniad_datndvh.sql -Raw -Encoding utf8 | & "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p15082005@h
   ```

### 2.2. Khởi chạy Backend API Server
```powershell
# Cài đặt dependency (nếu chưa cài)
npm install

# Khởi chạy Backend Server (hỗ trợ TypeScript qua tsx)
npm run dev:server
```
- Máy chủ API chạy tại: `http://localhost:3000`.
- API endpoint tuyển sinh: `http://localhost:3000/api/v1/programs`, `/api/v1/chat/send`, v.v.

### 2.3. Khởi chạy Frontend Web Client
Mở một cửa sổ PowerShell thứ hai:
```powershell
npm run dev
```
- Trình duyệt truy cập: `http://localhost:5173`.
- Giao diện có tính năng Hot Module Replacement (HMR) tức thì.

---

## 3. BIẾN MÔI TRƯỜNG CỐT LÕI (.env)

| Tên biến | Giá trị mẫu | Mục đích |
|---|---|---|
| `PORT` | `3000` | Cổng HTTP Server của Backend |
| `DATABASE_URL` | `mysql://root:15082005%40h@localhost:3306/uniad_datndvh` | Chuỗi kết nối MySQL với Connection Pool |
| `GEMINI_API_KEY` | `AIzaSy...` | Khóa API Google Gemini phục vụ sinh câu trả lời RAG Chatbot |
| `GEMINI_MODEL` | `gemini-1.5-flash` | Tên mô hình ngôn ngữ lớn |
| `JWT_ACCESS_SECRET` | *Chuỗi bí mật SHA-256* | Ký token xác thực Access Token |
| `JWT_REFRESH_SECRET`| *Chuỗi bí mật SHA-256* | Ký Refresh Token cấp mới phiên |
