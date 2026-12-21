# UniAd AI — CỔNG THÔNG TIN & CHATBOT AI TƯ VẤN TUYỂN SINH ĐẠI HỌC DATNDVH

> **ĐỒ ÁN TỐT NGHIỆP CÔNG NGHỆ THÔNG TIN**  
> **Sinh viên thực hiện**: **Đinh Văn Hiếu**  
> **Mã số sinh viên**: **2310900122**  
> **Lớp chuyên ngành**: **K23CNT2**  
> **Tên cơ sở đào tạo**: **Trường Đại học DATNDVH** (Mã trường: `DATNDVH`)  

---

## 🌟 GIỚI THIỆU ĐỀ TÀI

**UniAd AI** là hệ sinh thái phần mềm Full-Stack hiện đại phục vụ công tác truyền thông và tư vấn tuyển sinh đại học trực tuyến. Hệ thống kết hợp giữa **Cổng thông tin tuyển sinh chính quy** và **Trợ lý Chatbot AI ứng dụng kỹ thuật RAG (Retrieval-Augmented Generation)** giúp thí sinh tra cứu thông tin chính xác 100% kèm số trang trích dẫn từ Đề án tuyển sinh năm 2026 của Nhà trường.

### Điểm nổi bật của đề tài:
1. **Kiến trúc RAG minh bạch**: Chatbot AI trích xuất ngữ cảnh trực tiếp từ các tài liệu Đề án tuyển sinh trong cơ sở dữ liệu MySQL, đính kèm số trang và đề mục tham chiếu (`message_sources`), loại bỏ hoàn toàn hiện tượng sinh thông tin ảo (hallucination).
2. **Cơ sở dữ liệu MySQL Server 8.0**: Thiết kế chuẩn hóa 3NF với 23 bảng quan hệ chặt chẽ, tối ưu hóa chỉ mục (Indexes) và Connection Pool.
3. **Bảo mật chuẩn công nghiệp**: Mật khẩu mã hóa bằng thuật toán đoạt giải quốc tế **Argon2id**, xác thực phân quyền đa tầng qua JWT (Candidate, Staff Admissions, Admin).
4. **Phân hệ Cán bộ Tuyển sinh**: Dashboard tiếp nhận hồ sơ, thống kê số liệu real-time, cập nhật trạng thái tư vấn và ghi chép nhật ký cuộc gọi (`consultation_notes`).
5. **Widget Chatbot Nổi (Floating Widget)**: Hiện diện trên toàn bộ các trang công khai giúp thí sinh tương tác với AI mọi lúc mọi nơi.
6. **Đạt 19/20 tiêu chí Launch**: Trang 404 tùy chỉnh, CTA chuẩn UX, robots.txt, OpenGraph, JSON-LD Structured Data `CollegeOrUniversity`.

---

## 🛠️ CÔNG NGHỆ SỬ DỤNG

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Motion, Lucide Icons, React Hook Form, Zod.
- **Backend API**: Node.js, Express, TypeScript, REST API v1 (`/api/v1/`).
- **Cơ sở dữ liệu**: MySQL Server 8.0, connection pool `mysql2`.
- **Trí tuệ nhân tạo (AI)**: Google Gemini AI (GenAI SDK), RAG Chunk Indexing & Citation Engine.
- **Bảo mật**: Argon2id hashing, JSON Web Tokens (Access + Refresh tokens), Helmet, CORS.
- **Hạ tầng & Đóng gói**: Docker, Docker Compose, Redis.

---

## 🚀 HƯỚNG DẪN KHỞI CHẠY HỆ THỐNG

### Cách 1: Chạy trực tiếp (Local Development)

#### 1. Nạp Cơ sở dữ liệu MySQL:
Mở MySQL Workbench hoặc chạy lệnh PowerShell:
```powershell
Get-Content .\uniad_datndvh.sql -Raw -Encoding utf8 | & "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p15082005@h
```

#### 2. Cài đặt thư viện:
```powershell
npm install
```

#### 3. Chạy toàn bộ hệ thống (Backend + Frontend song song):
```powershell
npm run dev
```
- Frontend Web: `http://localhost:5173`
- Backend API: `http://localhost:3000`

---

### Cách 2: Chạy bằng Docker Compose (Production Ready)
```bash
docker-compose up -d --build
```
Hệ thống sẽ tự động khởi tạo MySQL 8.0 (kèm 23 bảng seed data), Redis và Web App chạy tại `http://localhost:3000`.

---

## 🧪 BỘ KIỂM THỬ TỰ ĐỘNG (TEST SUITE)

Để chạy kiểm thử tự động toàn diện kiểm tra kết nối MySQL và các tầng nghiệp vụ:
```powershell
# Chạy toàn bộ test suite
npm test

# Hoặc chạy từng bài test độc lập:
npm run test:admissions   # Kiểm thử 7 endpoint tuyển sinh cốt lõi
npm run test:auth         # Kiểm thử Đăng ký -> Argon2id -> Đăng nhập -> JWT
npm run test:chat         # Kiểm thử Chatbot RAG -> Trích dẫn số trang -> Like 5 sao
```

---

## 👥 TÀI KHOẢN MẪU ĐỂ BẢO VỆ ĐỒ ÁN

| Vai trò | Email đăng nhập | Mật khẩu | Chức năng demo |
|---|---|---|---|
| **Quản trị viên (Admin)** | `admin@datndvh.edu.vn` | `Admin@123456` | Quản trị toàn hệ thống, tài khoản, thống kê |
| **Cán bộ tuyển sinh (Staff)** | `tuyensinh@datndvh.edu.vn` | `Staff@123456` | Quản lý hồ sơ tại `/dashboard/admissions`, ghi chú tư vấn |
| **Thí sinh (Candidate)** | `thisinh@gmail.com` | `ThiSinh@123456` | Tra cứu, chat AI, nộp hồ sơ, xem Cổng thí sinh `/portal` |

---

## 📚 TÀI LIỆU KỸ THUẬT CHI TIẾT (THƯ MỤC `docs/`)

- [`docs/user-guide.md`](docs/user-guide.md): **Cẩm nang bảo vệ đồ án tốt nghiệp** (Kịch bản 5 bước demo trước Hội đồng & câu hỏi phản biện).
- [`docs/rag-chatbot-architecture.md`](docs/rag-chatbot-architecture.md): Tài liệu kiến trúc RAG Chatbot, trích xuất citations và cơ chế feedback.
- [`docs/database-erd.md`](docs/database-erd.md): Thiết kế sơ đồ thực thể Mermaid ERD 23 bảng dữ liệu MySQL.
- [`docs/api-documentation.md`](docs/api-documentation.md): Đặc tả chi tiết hợp đồng API RESTful `/api/v1/`.
- [`docs/architecture.md`](docs/architecture.md): Báo cáo so sánh kiến trúc As-Is và To-Be.
- [`docs/checklist-20-criteria.md`](docs/checklist-20-criteria.md): Bảng kiểm tra đánh giá 20 tiêu chí launch website chuẩn đại học.
- [`docs/deployment-guide.md`](docs/deployment-guide.md): Hướng dẫn triển khai Docker và Bare-Metal.
