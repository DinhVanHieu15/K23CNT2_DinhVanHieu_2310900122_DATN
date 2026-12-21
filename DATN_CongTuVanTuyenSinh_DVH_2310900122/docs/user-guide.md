# HƯỚNG DẪN VẬN HÀNH & KỊCH BẢN BẢO VỆ ĐỒ ÁN TỐT NGHIỆP CNTT

> **Đề tài**: Xây dựng Website Tư Vấn Tuyển Sinh Tích Hợp Chatbot AI (UniAd AI)  
> **Sinh viên thực hiện**: **Đinh Văn Hiếu**  
> **Mã số sinh viên**: **2310900122**  
> **Lớp chuyên ngành**: **K23CNT2**  
> **Tên cơ sở đào tạo**: **Trường Đại học DATNDVH** (Mã trường: `DATNDVH`)  

---

## PHẦN 1. THÔNG SỐ HỆ THỐNG & TÀI KHOẢN TRẢI NGHIỆM

### 1.1. Cơ sở dữ liệu MySQL Server 8.0
- **Host**: `localhost:3306`
- **Database Name**: `uniad_datndvh`
- **Tài khoản**: `root`
- **Mật khẩu**: `15082005@h`
- **File DDL & Seed Data**: `uniad_datndvh.sql`

### 1.2. Danh sách tài khoản mẫu để demo trước Hội đồng
| Vai trò | Email đăng nhập | Mật khẩu | Quyền hạn và phạm vi truy cập |
|---|---|---|---|
| **Quản trị viên (Admin)** | `admin@datndvh.edu.vn` | `Admin@123456` | Toàn quyền cấu hình hệ thống, quản lý tài khoản, xem thống kê và hồ sơ tuyển sinh |
| **Cán bộ tuyển sinh (Staff)** | `tuyensinh@datndvh.edu.vn` | `Staff@123456` | Quản lý hồ sơ đăng ký tư vấn, gọi điện hỗ trợ thí sinh, ghi chú cuộc gọi |
| **Thí sinh (Candidate)** | `thisinh@gmail.com` | `ThiSinh@123456` | Tra cứu tuyển sinh, chat với AI, nộp hồ sơ xét tuyển và theo dõi kết quả tại Cổng thí sinh (`/portal`) |

---

## PHẦN 2. HƯỚNG DẪN KHỞI CHẠY ỨNG DỤNG

### Bước 1: Khởi động Backend API Server (Node.js Express TypeScript)
Mở một cửa sổ PowerShell tại thư mục dự án:
```powershell
npm run dev:server
```
Server sẽ chạy tại: `http://localhost:3000` (hoặc cổng cấu hình). Các endpoint tuyển sinh sẵn sàng tại prefix `/api/v1/`.

### Bước 2: Khởi động Frontend Client (React Vite TypeScript)
Mở một cửa sổ PowerShell thứ hai:
```powershell
npm run dev
```
Truy cập trình duyệt tại: `http://localhost:5173`.

---

## PHẦN 3. KỊCH BẢN DEMO TỪNG BƯỚC KHI BẢO VỆ TRƯỚC HỘI ĐỒNG

Khi bước lên bảo vệ đồ án tốt nghiệp, bạn hãy trình bày theo 5 kịch bản mạch lạc sau:

### Kịch bản 1: Giới thiệu Cổng thông tin tuyển sinh Đại học DATNDVH
1. Trình duyệt mở trang chủ: `http://localhost:5173`.
2. Trình bày với Hội đồng:
   - Header chuẩn phong cách Đại học, thanh điều hướng đầy đủ: Giới thiệu, Tuyển sinh, Ngành đào tạo, Học phí - Học bổng, Tin tức, Đăng ký xét tuyển.
   - Banner tuyển sinh năm 2026 với 2.000 chỉ tiêu, nút CTA "Đăng ký xét tuyển ngay" và "Trò chuyện cùng AI".
   - Bộ lọc tra cứu ngành học trực quan theo Khoa (CNTT, Thiết kế, Kinh tế, Ngôn ngữ).
   - Truy cập trang chi tiết ngành Công nghệ thông tin (`/nganh-hoc/cntt-7480201`), chỉ rõ: Chỉ tiêu (350), 4 tổ hợp xét tuyển (A00, A01, C01, D01), ngưỡng điểm sàn (19.5 - 20.0), học phí công khai và chuẩn đầu ra việc làm.

### Kịch bản 2: Trải nghiệm Chatbot AI Tuyển sinh ứng dụng kỹ thuật RAG
1. Bấm vào nút "Trò chuyện cùng AI" trên thanh điều hướng hoặc truy cập `/chat`.
2. Gửi câu hỏi: *"Ngành Công nghệ thông tin xét tuyển như thế nào và học phí là bao nhiêu?"*
3. Chỉ cho Hội đồng thấy các điểm đột phá:
   - **Tốc độ phản hồi nhanh**: Trợ lý AI phân tích và tổng hợp câu trả lời tự nhiên.
   - **Bằng chứng trích dẫn (Citations)**: Bên dưới câu trả lời có hộp thông tin màu xanh:
     - Nguồn: *Đề án tuyển sinh trình độ Đại học chính quy năm 2026 - Trường Đại học DATNDVH*
     - Mục: *Mục 2.1: Ngành Công nghệ thông tin*
     - Trang: *Trang 6*
   - **Quick Replies**: Gợi ý các câu hỏi tiếp theo (Điểm chuẩn, Học bổng, Đăng ký).
   - **Công cụ tương tác**: Thử bấm **"Sao chép"** (hiển thị thông báo Đã sao chép) và bấm **Like 5 sao** (lưu trực tiếp vào bảng `chat_feedback` của MySQL).
   - **Lịch sử hội thoại**: Bấm "Hội thoại mới", danh sách cuộc trò chuyện cũ xuất hiện ở thanh bên trái.

### Kịch bản 3: Nộp hồ sơ xét tuyển trực tuyến & Trang Cảm ơn
1. Bấm vào nút "Đăng ký xét tuyển" trên Header (`/dang-ky-xet-tuyen`).
2. Điền thông tin thí sinh:
   - Họ và tên: *Nguyễn Văn An*
   - Số điện thoại: *0912345678*
   - Email: *nguyenvanan@gmail.com*
   - Trường THPT: *THPT Chu Văn An* — Tỉnh thành: *Hà Nội*
   - Ngành quan tâm: *Công nghệ thông tin*
   - Phương thức: *Xét tuyển học bạ THPT*
3. Bấm "Gửi hồ sơ đăng ký".
4. Hệ thống chuyển ngay sang **Trang Cảm ơn (Thank-You Page)** tại `/cam-on`:
   - Hiển thị Mã tiếp nhận hồ sơ.
   - Hướng dẫn các bước chuẩn bị bản sao học bạ và số Hotline hỗ trợ 24/7.

### Kịch bản 4: Cổng thông tin Thí sinh (Candidate Portal)
1. Đăng nhập tài khoản thí sinh tại `/login`.
2. Hệ thống chuyển hướng tự động vào **Cổng Thí sinh (`/portal`)**:
   - Thí sinh theo dõi danh sách tất cả các nguyện vọng và hồ sơ đã gửi.
   - Hiển thị rõ trạng thái: *Đang chờ xử lý* -> *Đang tư vấn* -> *Đã trúng tuyển*.

### Kịch bản 5: Phân hệ Quản trị Tuyển sinh dành cho Cán bộ & Admin
1. Đăng xuất và đăng nhập bằng tài khoản Cán bộ tuyển sinh (`admin@datndvh.edu.vn` / `Admin@123456`).
2. Menu Dashboard tự động hiển thị mục **"Hồ sơ Tuyển sinh" (`/dashboard/admissions`)**.
3. Tại giao diện này, thực hiện thao tác:
   - Xem 4 thẻ thống kê: Tổng số hồ sơ, Chờ xử lý, Đang tư vấn, Đã nhập học.
   - Tìm kiếm nhanh thí sinh *Nguyễn Văn An*.
   - Bấm nút **"Xử lý"**: Chuyển trạng thái sang *Đang tư vấn (In Progress)*, chọn kết quả *Đã tư vấn qua điện thoại*, nhập ghi chú: *"Thí sinh có học bạ 22.5 điểm, hướng dẫn nộp hồ sơ đợt 1 để nhận học bổng 30%"*.
   - Bấm "Lưu cập nhật": Bảng dữ liệu được cập nhật ngay lập tức vào MySQL.

---

## PHẦN 4. CÁC CÂU HỎI HỘI ĐỒNG THƯỜNG HỎI & CÁCH TRẢ LỜI

**Câu hỏi 1: Tại sao em lại dùng kiến trúc RAG thay vì huấn luyện (Fine-tune) lại mô hình AI?**
> *Trả lời*: Tuyển sinh đại học là lĩnh vực đòi hỏi dữ liệu chính xác tuyệt đối và thường xuyên thay đổi theo từng năm tuyển sinh. Nếu Fine-tune:
> 1. Chi phí huấn luyện và GPU rất cao.
> 2. Dễ xảy ra hiện tượng "ảo giác" (hallucination) tự sinh điểm sai.
> 3. Không thể trích dẫn chính xác số trang và đề mục tài liệu nguồn.
> Áp dụng RAG (Retrieval-Augmented Generation) giúp hệ thống truy xuất đúng đoạn văn bản trong Đề án tuyển sinh 2026 của trường trước khi gửi cho LLM tổng hợp, bảo đảm 100% minh bạch và có bằng chứng trích dẫn rõ ràng.

**Câu hỏi 2: Cơ chế bảo mật mật khẩu người dùng trong hệ thống như thế nào?**
> *Trả lời*: Toàn bộ mật khẩu của Quản trị viên, Cán bộ tuyển sinh và Thí sinh đều được băm bằng thuật toán **Argon2id** (thuật toán đoạt giải nhất tại Password Hashing Competition), có thêm muối ngẫu nhiên (salt) chống lại tấn công Rainbow Table và GPU Cracking. Xác thực phiên làm việc sử dụng JSON Web Token (JWT) có kiểm tra vai trò (Role-based Access Control).

**Câu hỏi 3: Cơ sở dữ liệu MySQL được thiết kế thế nào để chống dư thừa dữ liệu?**
> *Trả lời*: Cơ sở dữ liệu `uniad_datndvh` gồm 23 bảng đạt chuẩn hóa 3NF:
> - Tách biệt rõ ràng Khoa (`faculties`), Ngành đào tạo (`programs`), và Chính sách học phí (`tuition_policies`).
> - Bảng `consultation_requests` lưu thông tin nguyện vọng liên kết khóa ngoại với tài khoản thí sinh và ngành học.
> - Bảng `message_sources` và `chat_feedback` liên kết chặt chẽ với tin nhắn `chat_messages` để lưu trữ nhật ký kiểm toán RAG.
