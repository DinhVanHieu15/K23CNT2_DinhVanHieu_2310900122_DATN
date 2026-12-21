# TÀI LIỆU API CONTRACT — UNIAD AI (REST API v1)

> **Dự án**: UniAd AI — Cổng Thông Tin Tuyển Sinh & Chatbot AI Đại học  
> **Phiên bản API**: v1 (`/api/v1/`)  
> **Chuẩn định dạng**: JSON, RESTful, HTTP Status Codes chuẩn quốc tế  
> **Bảo mật**: Bearer Token (JWT), CORS giới hạn, Helmet, Argon2id  

---

## 1. NGUYÊN TẮC CHUNG

1. **URL Prefix**: Tất cả các API nghiệp vụ đều có tiền tố `/api/v1/`.
2. **Cấu trúc phản hồi tiêu chuẩn**:
   ```json
   {
     "success": true,
     "message": "Thông báo ngắn gọn bằng tiếng Việt",
     "data": { ... },
     "meta": {
       "page": 1,
       "limit": 10,
       "total": 45,
       "totalPages": 5
     }
   }
   ```
3. **Cấu trúc phản hồi lỗi**:
   ```json
   {
     "success": false,
     "message": "Mô tả lỗi dễ hiểu cho người dùng",
     "errorCode": "VALIDATION_ERROR",
     "errors": [
       { "field": "email", "message": "Email không hợp lệ" }
     ]
   }
   ```
4. **Mã HTTP Status**:
   - `200 OK`: Truy vấn hoặc xử lý thành công.
   - `201 Created`: Tạo mới bản ghi thành công (Đăng ký, Gửi form tư vấn).
   - `400 Bad Request`: Dữ liệu đầu vào sai validation.
   - `401 Unauthorized`: Chưa đăng nhập hoặc token hết hạn.
   - `403 Forbidden`: Không có quyền truy cập tài nguyên (ví dụ User cố gọi API Admin).
   - `404 Not Found`: Không tìm thấy bản ghi.
   - `429 Too Many Requests`: Vượt quá giới hạn Rate Limit.
   - `500 Internal Server Error`: Lỗi máy chủ (ghi log nội bộ, không lộ stack trace cho client).

---

## 2. DANH MỤC API ENDPOINTS

### 2.1. Authentication & Tài khoản (`/api/v1/auth`)

| Phương thức | Đường dẫn | Quyền truy cập | Mô tả |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Công khai | Đăng ký tài khoản thí sinh bằng Email + Mật khẩu |
| `POST` | `/api/v1/auth/login` | Công khai | Đăng nhập bằng Email + Mật khẩu (trả về Access Token + Refresh Cookie) |
| `POST` | `/api/v1/auth/logout` | Đã xác thực | Đăng xuất, hủy cookie và vô hiệu hóa phiên |
| `POST` | `/api/v1/auth/refresh-token` | Công khai | Cấp Access Token mới từ Refresh Token hợp lệ |
| `POST` | `/api/v1/auth/forgot-password` | Công khai | Gửi mã OTP 6 số xác thực đặt lại mật khẩu về Email |
| `POST` | `/api/v1/auth/reset-password` | Công khai | Xác thực OTP và đặt lại mật khẩu mới |
| `GET` | `/api/v1/auth/oauth/providers` | Công khai | Lấy danh sách mạng xã hội được kích hoạt (Google, Facebook) |
| `GET` | `/api/v1/auth/oauth/:provider` | Công khai | Khởi tạo luồng OAuth 2.0 chuyển hướng sang Google/Facebook |
| `GET` | `/api/v1/auth/oauth/:provider/callback` | Công khai | Nhận Authorization code từ Provider và cấp One-time Ticket |
| `POST` | `/api/v1/auth/oauth/exchange` | Công khai | Đổi One-time Ticket lấy Access Token an toàn |
| `GET` | `/api/v1/users/me` | Đã xác thực | Lấy hồ sơ tài khoản hiện tại |
| `PUT` | `/api/v1/users/me` | Đã xác thực | Cập nhật thông tin cá nhân (Họ tên, SĐT, Avatar) |
| `PUT` | `/api/v1/users/change-password` | Đã xác thực | Đổi mật khẩu cho người dùng đang đăng nhập |

---

### 2.2. Tuyển sinh & Ngành đào tạo (`/api/v1/admissions` & `/api/v1/programs`)

| Phương thức | Đường dẫn | Quyền truy cập | Mô tả |
|---|---|---|---|
| `GET` | `/api/v1/faculties` | Công khai | Danh sách tất cả các khoa đào tạo (Khoa CNTT, Thiết kế, Kinh tế...) |
| `GET` | `/api/v1/faculties/:slug` | Công khai | Xem chi tiết khoa đào tạo, danh sách ngành thuộc khoa |
| `GET` | `/api/v1/programs` | Công khai | Tra cứu danh sách ngành học (hỗ trợ lọc theo Khoa, Khối thi, Từ khóa) |
| `GET` | `/api/v1/programs/:slug` | Công khai | Xem chi tiết ngành học (Mã ngành, Tổ hợp môn, Chỉ tiêu, Điểm chuẩn, Học phí) |
| `GET` | `/api/v1/admissions/years` | Công khai | Lấy danh sách các năm tuyển sinh (chỉ rõ năm hiện hành 2026) |
| `GET` | `/api/v1/admissions/methods` | Công khai | Danh sách 4 phương thức xét tuyển (Thi THPT, Học bạ, ĐGNL, Tuyển thẳng) |
| `GET` | `/api/v1/admissions/tuitions` | Công khai | Biểu phí học phí theo ngành học và niên khóa |
| `GET` | `/api/v1/admissions/scholarships` | Công khai | Danh mục chính sách học bổng tuyển sinh hiện hành |

---

### 2.3. Đăng ký & Theo dõi Tư vấn Tuyển sinh (`/api/v1/consultations`)

| Phương thức | Đường dẫn | Quyền truy cập | Mô tả |
|---|---|---|---|
| `POST` | `/api/v1/consultations` | Công khai | Gửi form đăng ký tư vấn xét tuyển trực tuyến |
| `GET` | `/api/v1/consultations/my-requests` | Thí sinh (User) | Thí sinh xem danh sách và tiến độ hồ sơ tư vấn của mình |
| `GET` | `/api/v1/consultations/:id` | Thí sinh/Staff | Xem chi tiết trạng thái một yêu cầu tư vấn cụ thể |

---

### 2.4. Chatbot Tuyển sinh Thông minh & RAG (`/api/v1/chat`)

| Phương thức | Đường dẫn | Quyền truy cập | Mô tả |
|---|---|---|---|
| `POST` | `/api/v1/chat/messages` | Công khai / User | Gửi câu hỏi cho Chatbot AI tuyển sinh. AI áp dụng RAG trích xuất tài liệu NTU và trả lời kèm danh sách nguồn trích dẫn (`sources`) |
| `GET` | `/api/v1/chat/conversations` | Thí sinh (User) | Lấy lịch sử danh sách các phiên hội thoại của người dùng |
| `GET` | `/api/v1/chat/conversations/:id/messages` | Thí sinh (User) | Lấy chi tiết lịch sử tin nhắn của một phiên hội thoại |
| `DELETE` | `/api/v1/chat/conversations/:id` | Thí sinh (User) | Xóa lịch sử phiên hội thoại |
| `POST` | `/api/v1/chat/feedback` | Công khai / User | Đánh giá câu trả lời của AI (Like/Dislike kèm phản hồi góp ý) |
| `POST` | `/api/v1/chat/request-agent` | Công khai / User | Yêu cầu chuyển giao hội thoại sang cán bộ tuyển sinh trực tiếp |

---

### 2.5. Tin tức & Thư viện số (`/api/v1/news` & `/api/v1/faqs`)

| Phương thức | Đường dẫn | Quyền truy cập | Mô tả |
|---|---|---|---|
| `GET` | `/api/v1/news` | Công khai | Lấy danh sách tin tức tuyển sinh, hoạt động của trường (phân trang, lọc theo category) |
| `GET` | `/api/v1/news/:slug` | Công khai | Xem chi tiết bài viết tin tức tuyển sinh |
| `GET` | `/api/v1/faqs` | Công khai | Lấy danh sách câu hỏi thường gặp FAQ (phân loại theo nhóm chủ đề) |
| `GET` | `/api/v1/documents/public` | Công khai | Tải các văn bản đề án, mẫu đơn đăng ký xét tuyển PDF chính thức |

---

### 2.6. Bàn làm việc Cán bộ Tuyển sinh (`/api/v1/staff`)

| Phương thức | Đường dẫn | Quyền truy cập | Mô tả |
|---|---|---|---|
| `GET` | `/api/v1/staff/consultations` | Cán bộ tuyển sinh | Danh sách yêu cầu tư vấn cần xử lý (lọc theo trạng thái, ngành học, ngày tạo) |
| `PUT` | `/api/v1/staff/consultations/:id/status` | Cán bộ tuyển sinh | Cập nhật trạng thái hồ sơ tư vấn (Đã liên hệ, Đã nhận học bạ, Trúng tuyển) |
| `POST` | `/api/v1/staff/consultations/:id/notes` | Cán bộ tuyển sinh | Thêm ghi chú nội bộ sau cuộc gọi tư vấn |
| `GET` | `/api/v1/staff/conversations` | Cán bộ tuyển sinh | Danh sách khách đang chờ tư vấn viên tiếp quản trực tuyến |
| `POST` | `/api/v1/staff/conversations/:id/takeover` | Cán bộ tuyển sinh | Nhận quyền tiếp quản cuộc trò chuyện từ Bot |

---

### 2.7. Quản trị Hệ thống (`/api/v1/admin`)

| Phương thức | Đường dẫn | Quyền truy cập | Mô tả |
|---|---|---|---|
| `GET` | `/api/v1/admin/users` | Admin | Quản lý danh sách người dùng, phân vai trò (`admin`, `staff_admissions`, `candidate`) |
| `PUT` | `/api/v1/admin/users/:id/role` | Admin | Cập nhật quyền hạn người dùng |
| `POST` | `/api/v1/admin/faculties` | Admin | Thêm mới Khoa đào tạo |
| `PUT` | `/api/v1/admin/faculties/:id` | Admin | Cập nhật thông tin Khoa |
| `DELETE` | `/api/v1/admin/faculties/:id` | Admin | Xóa Khoa |
| `POST` | `/api/v1/admin/programs` | Admin | Thêm mới Ngành học và chính sách tuyển sinh |
| `PUT` | `/api/v1/admin/programs/:id` | Admin | Cập nhật thông tin Ngành học |
| `POST` | `/api/v1/admin/knowledge/upload` | Admin | Tải tài liệu Đề án tuyển sinh (PDF/DOCX) lên hệ thống |
| `POST` | `/api/v1/admin/knowledge/ingest` | Admin | Kích hoạt tác vụ chia nhỏ và sinh Vector Embedding cho tài liệu |
| `GET` | `/api/v1/admin/analytics/overview` | Admin | Báo cáo thống kê: Thí sinh đăng ký, câu hỏi AI, ngành học được quan tâm nhất |
| `GET` | `/api/v1/admin/audit-logs` | Admin | Xem nhật ký hoạt động hệ thống |

---

## 3. CHI TIẾT CONTRACT CHO CHỨC NĂNG CHỦ CHỐT (CORE SAMPLES)

### 3.1. Chat RAG Tuyển sinh: `POST /api/v1/chat/messages`

**Request Headers:**
- `Content-Type`: `application/json`
- `Authorization`: `Bearer <token>` *(tùy chọn)*

**Request Body:**
```json
{
  "conversationId": "c1f7a0b2-8419-4cb5-bf9c-6a3809cf901a",
  "content": "Ngành Công nghệ thông tin Đại học Nguyễn Trãi năm 2026 xét tuyển những tổ hợp nào và học phí là bao nhiêu?"
}
```

**Response 200 OK:**
```json
{
  "success": true,
  "data": {
    "messageId": "m-9941a547",
    "conversationId": "c1f7a0b2-8419-4cb5-bf9c-6a3809cf901a",
    "reply": "Chào bạn! Theo Đề án tuyển sinh năm 2026 của Trường Đại học Nguyễn Trãi (Mã trường: NTU):\n\n1. **Ngành Công nghệ thông tin (Mã ngành: 7480201)** xét tuyển các tổ hợp môn sau:\n- A00: Toán, Vật lý, Hóa học\n- A01: Toán, Vật lý, Tiếng Anh\n- C01: Toán, Ngữ văn, Vật lý\n- D01: Toán, Ngữ văn, Tiếng Anh\n\n2. **Học phí**: Mức học phí dự kiến đối với ngành Công nghệ thông tin dao động từ 15.000.000 VNĐ đến 18.000.000 VNĐ mỗi học kỳ (mỗi năm học gồm 2 - 3 học kỳ tùy tiến độ học).\n\nTrường cam kết hỗ trợ 100% sinh viên tìm kiếm cơ hội thực tập và việc làm tại các doanh nghiệp đối tác sau khi tốt nghiệp. Bạn có muốn đăng ký nhận tư vấn xét tuyển chi tiết cho ngành CNTT không?",
    "sources": [
      {
        "documentTitle": "Đề án tuyển sinh Trường Đại học Nguyễn Trãi năm 2026",
        "section": "Mục 2. Tổ hợp xét tuyển các ngành đào tạo Đại học chính quy",
        "page": 8,
        "citation": "Ngành Công nghệ thông tin (Mã ngành: 7480201) xét tuyển các tổ hợp môn: A00, A01, C01, D01.",
        "url": "/docs/de-an-tuyen-sinh-ntu-2026.pdf"
      },
      {
        "documentTitle": "Quy định mức thu học phí năm học 2026 - 2027",
        "section": "Biểu phí khối ngành Công nghệ & Kỹ thuật",
        "page": 2,
        "citation": "Học phí ngành CNTT dao động khoảng 15.000.000 VNĐ đến 18.000.000 VNĐ/học kỳ.",
        "url": "/docs/chinh-sach-hoc-phi-ntu-2026.pdf"
      }
    ],
    "suggestedQuestions": [
      "Phương thức xét học bạ ngành CNTT cần điều kiện gì?",
      "Trường có chính sách học bổng nào cho tân sinh viên năm 2026?",
      "Tôi muốn đăng ký tư vấn xét tuyển trực tiếp"
    ]
  }
}
```

### 3.2. Đăng ký Tư vấn Tuyển sinh: `POST /api/v1/consultations`

**Request Body:**
```json
{
  "fullName": "Nguyễn Văn An",
  "phone": "0987654321",
  "email": "nguyenvanan.thpt@gmail.com",
  "highSchool": "THPT Quang Trung",
  "province": "Hà Nội",
  "programId": 1,
  "admissionMethodId": 2,
  "notes": "Em muốn hỏi về quy trình nộp hồ sơ xét học bạ đợt 1 và xét tuyển học bổng khát vọng."
}
```

**Response 201 Created:**
```json
{
  "success": true,
  "message": "Đăng ký tư vấn tuyển sinh thành công! Ban tư vấn tuyển sinh ĐH Nguyễn Trãi sẽ liên hệ với bạn trong vòng 24 giờ.",
  "data": {
    "requestId": 108,
    "candidateName": "Nguyễn Văn An",
    "programName": "Công nghệ thông tin",
    "status": "pending",
    "createdAt": "2026-10-14T04:00:00.000Z"
  }
}
```
