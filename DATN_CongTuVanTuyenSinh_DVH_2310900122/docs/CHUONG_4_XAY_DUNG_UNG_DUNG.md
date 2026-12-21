# CHƯƠNG 4. XÂY DỰNG ỨNG DỤNG

> **Đề tài**: Xây dựng Cổng thông tin và Trợ lý Chatbot AI tư vấn tuyển sinh đại học trực tuyến (UniAd AI)  
> **Cơ sở đào tạo**: Trường Đại học DATNDVH (Mã trường: `DATNDVH`)  
> **Sinh viên thực hiện**: **Đinh Văn Hiếu** — **MSV**: `2310900122` — **Lớp**: `K23CNT2`  

---

Chương này trình bày chi tiết môi trường cài đặt, các công cụ, ngôn ngữ lập trình và thư viện nền tảng đã sử dụng, kết quả xây dựng và triển khai giao diện thực tế của hệ thống **Cổng thông tin và Trợ lý Chatbot AI tư vấn tuyển sinh trực tuyến (UniAd AI)** tại Trường Đại học DATNDVH, đồng thời xây dựng và thực thi bộ kịch bản kiểm thử chức năng, API RAG và bảo mật nhằm đánh giá độ chính xác và tính ổn định của ứng dụng.

## 4.1 Các công cụ, ngôn ngữ nền tảng

Hệ thống được phát triển, tích hợp và kiểm thử trên môi trường máy chủ cục bộ với bộ công cụ, ngôn ngữ lập trình, thư viện và hệ quản trị cơ sở dữ liệu được thống kê chi tiết kèm phiên bản trong **Bảng 4.1**.

**Bảng 4.1. Danh sách công cụ, ngôn ngữ và môi trường phát triển hệ thống**

| STT | Hạng mục | Công cụ / Công nghệ | Phiên bản | Vai trò trong dự án |
|:---:|---|---|---|---|
| **1** | Môi trường lập trình (IDE) | Antigravity IDE | v1.x | Môi trường phát triển tích hợp (IDE) dùng để soạn thảo, quản lý mã nguồn và vận hành Terminal cho Frontend, Backend và AI Service |
| **2** | Môi trường thực thi | Node.js, npm, Python | Node.js v26.8.2 / npm v11.19.1 / Python v3.14.2 | Môi trường chạy máy chủ Backend API, quản lý gói thư viện và thực thi dịch vụ AI RAG |
| **3** | Ngôn ngữ lập trình | TypeScript, Python, SQL | TypeScript v6.0.3 / Python v3.14.2 / MySQL SQL 8.0 | Kiểm tra kiểu dữ liệu tĩnh xuyên suốt Frontend–Backend, xử lý AI/RAG và truy vấn CSDL |
| **4** | Giao diện (Frontend) | React, Vite, Tailwind CSS, React Router, Lucide React, Motion | React v19.3.1 / Vite v8.4.2 / Tailwind v4.3.5 / Router v7.18.7 / Lucide v1.90.0 / Motion v14.14.0 | Xây dựng giao diện SPA đáp ứng đa thiết bị (Cổng công khai, Cổng thí sinh, Dashboard), định tuyến, biểu tượng và hiệu ứng chuyển động |
| **5** | Biểu mẫu & Kết nối API | Axios, React Hook Form, Zod | Axios v1.22.0 / RHF v7.93.0 / Zod v4.6.7 | Gửi yêu cầu RESTful API bất đồng bộ kèm JWT, quản lý biểu mẫu đăng ký xét tuyển và kiểm tra ràng buộc dữ liệu đầu vào |
| **6** | Máy chủ (Backend API) | Express.js, `mysql2`, Multer, Nodemailer, `tsx` | Express v5.3.0 / `mysql2` v3.26.6 / Multer v2.5.0 / Nodemailer v10.6.6 / `tsx` v4.23.15 | Xây dựng RESTful API `/api/v1/`, kết nối Connection Pool MySQL, tải tệp học bạ/tài liệu, gửi email SMTP và chạy trực tiếp TypeScript |
| **7** | Trí tuệ nhân tạo & RAG | Google GenAI SDK (`@google/genai`), FastAPI, Uvicorn, Pydantic, LangChain, HTTPX | `@google/genai` v2.32.0 / FastAPI v0.143.0 / Uvicorn v0.54.0 / Pydantic v2.14.1 / LangChain v1.4.5 / HTTPX v0.28.1 | Xây dựng dịch vụ AI RAG truy xuất ngữ cảnh Đề án tuyển sinh 2026, lọc chống Prompt Injection và sinh câu trả lời kèm trích dẫn số trang qua Google Gemini |
| **8** | Bảo mật & Chống spam | Argon2, `jsonwebtoken`, Helmet, CORS, Cookie Parser | Argon2 v0.41.1 / JWT v9.0.3 / Helmet v8.3.1 / CORS v2.8.6 / Cookie Parser v1.4.7 | Băm mật khẩu chuẩn Argon2id, xác thực phiên JWT (Access & Refresh Token), phân quyền RBAC, bảo vệ HTTP Headers, CSRF và giới hạn tần suất `chatAiLimiter` |
| **9** | Cơ sở dữ liệu | MySQL Community Server & MySQL Workbench | MySQL v8.0.43 / Workbench v8.0.43 | Lưu trữ 32 bảng dữ liệu quan hệ chuẩn 3NF (`uniad_datndvh`), quản trị dữ liệu và trực quan hóa sơ đồ ERD |
| **10** | Kiểm thử & Chất lượng mã | Automated Test Suite (`tsx`), Oxlint | `tsx` v4.23.15 / Oxlint v1.97.0 | Thực thi bộ 6 kịch bản kiểm thử tự động (Admissions, Auth MySQL, OAuth, Chat RAG, Admin Contract, Security) và kiểm tra chất lượng mã tĩnh |


---

## 4.2. Kết quả đạt được

Sau quá trình thiết kế và lập trình triển khai theo kiến trúc phân tầng ba lớp kết hợp dịch vụ **AI RAG**, hệ thống **Cổng thông tin và Trợ lý Chatbot AI tư vấn tuyển sinh đại học trực tuyến (UniAd AI)** tại Trường Đại học DATNDVH đã hoàn thiện đầy đủ các phân hệ nghiệp vụ cốt lõi. Dưới đây là 05 phân hệ giao diện và chức năng tiêu biểu đã triển khai hoàn chỉnh trong sản phẩm thực tế.

### 4.2.1. Cổng thông tin tuyển sinh công khai và Tra cứu ngành đào tạo
Phân hệ công khai là điểm chạm đầu tiên dành cho thí sinh THPT và phụ huynh, được xây dựng chuẩn **Responsive Web Design** với nhận diện học thuật Xanh Navy (`#102f4d`) kết hợp điểm nhấn Vàng đồng (`#bd9457`) và nền trắng ngà (`#f8f8f5`):
- **Trang chủ tuyển sinh (`/`)**: Trình bày nổi bật chiến dịch tuyển sinh chính quy năm 2026 của Trường Đại học DATNDVH, thống kê thế mạnh đào tạo, 04 phương thức xét tuyển (Điểm thi THPT, Xét học bạ, Đánh giá năng lực, Tuyển thẳng) và các nút kêu gọi hành động (CTA) dẫn nhanh tới biểu mẫu đăng ký hoặc Trợ lý AI.
- **Tra cứu ngành học, học phí và học bổng (`/nganh-hoc`, `/hoc-phi-hoc-bong`)**: Cho phép tìm kiếm tức thì theo tên ngành, mã ngành Bộ GD&ĐT hoặc lọc theo Khoa quản lý; hiển thị chi tiết chỉ tiêu, tổ hợp môn xét tuyển, điểm chuẩn tham khảo, khung chương trình đào tạo và các mức **Học bổng Khát vọng DATNDVH** (100%, 50%, 30%).
- **Widget Chatbot nổi (`LiveChatWidget`)**: Luôn hiển thị ở góc phải dưới trên mọi trang công khai giúp thí sinh đặt câu hỏi mọi lúc mà không phải rời khỏi trang đang xem.

![Hình 4.1. Giao diện Cổng thông tin tuyển sinh công khai](images/hinh-4-1-trang-chu.png)

***Hình 4.1. Giao diện Cổng thông tin tuyển sinh công khai và Tra cứu ngành đào tạo***

---

### 4.2.2. Giao diện Trợ lý Chatbot AI Tuyển sinh ứng dụng kỹ thuật RAG
Phân hệ trợ lý ảo thông minh (`/chat`) là điểm nhấn công nghệ cốt lõi của đề tài, hoạt động tự động 24/7 nhằm giải tải áp lực cho đường dây nóng và loại bỏ hiện tượng sinh thông tin ảo (*hallucination*) của mô hình ngôn ngữ lớn:
- **Hỏi đáp ngôn ngữ tự nhiên kèm bằng chứng minh bạch**: Khi thí sinh đặt câu hỏi bằng tiếng Việt (về học phí, tổ hợp môn, chỉ tiêu, điều kiện học bổng), hệ thống kích hoạt tầng lọc chống *Prompt Injection*, truy xuất các phân mảnh văn bản tương đồng nhất từ kho tri thức Đề án tuyển sinh 2026 và gọi **Google Gemini** sinh câu trả lời rõ ràng, đính kèm **Hộp nguồn trích dẫn (`message_sources`)** ghi rõ tên Đề án, đề mục và **số trang gốc**.
- **Tiện ích tương tác và tối ưu hóa chất lượng**: Hỗ trợ quản lý danh sách lịch sử hội thoại theo phiên ở thanh bên trái, cung cấp các nút câu hỏi gợi ý nhanh (*Quick Replies*), sao chép câu trả lời một chạm, gửi đánh giá hài lòng (`Like/Dislike`, chấm 1–5 sao lưu vào bảng `chat_feedback`), bảo vệ chống spam qua `chatAiLimiter` và tự động chuyển sang cơ sở `faqs` nội bộ (*Fallback*) khi mất kết nối API bên ngoài.

![Hình 4.2. Giao diện Trợ lý Chatbot AI Tư vấn Tuyển sinh RAG](images/hinh-4-2-chatbot-rag.png)

***Hình 4.2. Giao diện Trợ lý Chatbot AI Tư vấn Tuyển sinh RAG kèm trích dẫn số trang***

---

### 4.2.3. Giao diện Đăng ký xét tuyển trực tuyến, Xác thực và Cổng Thí sinh
Phân hệ này khép kín quy trình từ lúc thí sinh nộp nguyện vọng cho đến khi chủ động theo dõi kết quả xét duyệt trực tuyến:
- **Đăng ký tư vấn xét tuyển (`/dang-ky-xet-tuyen`)**: Biểu mẫu trực quan tích hợp **React Hook Form + Zod** kiểm tra tính hợp lệ dữ liệu thời gian thực (định dạng số điện thoại, email, trường THPT, ngành đào tạo và phương thức xét tuyển quan tâm). Sau khi gửi thành công, hồ sơ được lưu vào bảng `consultation_requests` với trạng thái `pending` và chuyển hướng tới **Trang cảm ơn (`/cam-on`)** kèm hướng dẫn chuẩn bị giấy tờ tiếp theo.
- **Đăng ký, Đăng nhập an toàn (`/login`, `/signup`)**: Áp dụng thuật toán băm mật khẩu **Argon2id**, xác thực phiên bằng **JWT (Access Token & Refresh Token)**, hỗ trợ đăng nhập OAuth và tự động điều hướng đúng phân hệ theo vai trò RBAC.
- **Cổng Thí sinh (`/portal`)**: Không gian cá nhân hóa giúp thí sinh đã đăng nhập xem lại toàn bộ các hồ sơ đã nộp cùng trạng thái xử lý cập nhật theo thời gian thực từ cán bộ tuyển sinh.

![Hình 4.3. Giao diện Đăng ký xét tuyển trực tuyến](images/hinh-4-3-dang-ky-xet-tuyen.png)

***Hình 4.3. Giao diện Đăng ký xét tuyển trực tuyến và Cổng theo dõi hồ sơ Thí sinh***

---

### 4.2.4. Giao diện Dashboard Quản lý hồ sơ và Chăm sóc thí sinh (Cán bộ tuyển sinh)
Phân hệ tác nghiệp nội bộ (`/dashboard/admissions`) được bảo vệ bởi chuỗi middleware `authenticateToken`, `requireAuthenticated` và `requireStaff`, giúp Phòng Tuyển sinh số hóa hoàn toàn quy trình chăm sóc đầu mối thí sinh:
- **Thống kê trực quan phễu tuyển sinh**: Hiển thị các thẻ KPI tổng hợp theo thời gian thực gồm *Tổng số yêu cầu*, *Chờ gọi lại (`pending`)*, *Đang tư vấn (`in_progress`)* và *Đã chốt nhập học (`enrolled`)*.
- **Tìm kiếm, lọc và cập nhật hồ sơ không mất ngữ cảnh**: Hỗ trợ tìm nhanh theo họ tên, số điện thoại, trường THPT và lọc đa tiêu chí theo trạng thái/ngành học. Khi chọn xử lý một hồ sơ, cán bộ mở hộp thoại chi tiết để chuyển trạng thái vòng đời hồ sơ và ghi lại biên bản nội dung cuộc gọi vào bảng **`consultation_notes`**; mọi thay đổi được đồng bộ ngay lập tức về Cổng Thí sinh (`/portal`).

![Hình 4.4. Giao diện Dashboard Quản lý hồ sơ tuyển sinh](images/hinh-4-4-dashboard-ho-so.png)

***Hình 4.4. Giao diện Dashboard Quản lý hồ sơ và Ghi chú tư vấn tuyển sinh***

---

### 4.2.5. Giao diện Quản trị hệ thống, Kho tri thức RAG và Nhật ký Audit Logs (Admin)
Phân hệ dành riêng cho Quản trị viên cấp cao (`requireAdmin`, tài khoản `admin@datndvh.edu.vn`) cho phép làm chủ toàn bộ dữ liệu tuyển sinh, tri thức AI và an toàn hệ thống mà không cần can thiệp trực tiếp vào mã nguồn:
- **Quản trị danh mục đào tạo & tài khoản RBAC**: Thêm, sửa, ẩn mềm (*Soft Delete*) thông tin Khoa, Ngành đào tạo, Biểu phí học phí, Học bổng, Tin tức/FAQ; quản lý danh sách người dùng và phân quyền giữa `admin`, `staff_admissions`, `editor`, `candidate`.
- **Quản lý kho tri thức RAG (`/dashboard/rag-documents`)**: Cho phép tải file (`TXT/DOC/PDF`), nạp từ Link Web hoặc khai báo thủ công văn bản Đề án tuyển sinh mới, theo dõi số lượng phân mảnh `Vector Chunks Metadata` (`document_chunks_metadata`) và kích hoạt nút **Tái lập chỉ mục** (*Re-index RAG*) để Chatbot AI cập nhật ngay dữ liệu mới nhất.
- **Thống kê chuyên sâu và Nhật ký kiểm toán (`/dashboard/audit-logs`)**: Theo dõi lưu lượng hội thoại, điểm đánh giá hài lòng trung bình của Chatbot AI và tra cứu toàn bộ lịch sử thao tác quản trị (`CREATE`, `UPDATE`, `DELETE`, `REINDEX`, `LOGIN`) kèm địa chỉ IP nhằm phục vụ giám sát bảo mật.

![Hình 4.5. Giao diện Quản trị Kho tài liệu Tri thức AI RAG](images/hinh-4-5-quan-tri-rag.png)

***Hình 4.5. Giao diện Quản trị Kho tri thức RAG và Nhật ký kiểm toán hệ thống (Admin)***


---

## 4.3. Kiểm thử ứng dụng

### 4.3.1. Phương pháp và kỹ thuật kiểm thử áp dụng
Để đánh giá toàn diện tính đúng đắn, độ tin cậy và an toàn bảo mật của hệ thống **UniAd AI**, quá trình kiểm thử được thực hiện kết hợp giữa kiểm thử thủ công trên trình duyệt và bộ kịch bản kiểm thử tích hợp tự động (`tsx` chạy trực tiếp với máy chủ Express và cơ sở dữ liệu MySQL 8.0), áp dụng 04 kỹ thuật kiểm thử chuẩn mực:
1. **Kiểm thử hộp đen (Black-box Testing)**: Kiểm tra đầu vào – đầu ra của các chức năng và RESTful API `/api/v1/` đối chiếu trực tiếp với đặc tả yêu cầu ở Chương 2 mà không phụ thuộc chi tiết cài đặt bên trong.
2. **Phân hoạch tương đương (Equivalence Partitioning)**: Chia dữ liệu đầu vào thành các lớp hợp lệ (tài khoản đúng, câu hỏi thuộc Đề án 2026) và không hợp lệ (sai mật khẩu, câu hỏi ngoài phạm vi tuyển sinh) để tối ưu hóa số lượng ca kiểm thử.
3. **Phân tích giá trị biên (Boundary Value Analysis)**: Kiểm tra các ngưỡng biên bảo mật như độ dài tối thiểu của mật khẩu (`< 8` ký tự so với `>= 8` ký tự) và ngưỡng giới hạn tần suất truy cập (`X-RateLimit-Limit: 120`).
4. **Kiểm thử phân quyền và bảo mật (Security & RBAC Testing)**: Xác minh cơ chế bảo vệ chống truy cập trái phép theo vai trò (HTTP `401`/`403`), chống truy cập chéo dữ liệu người dùng khác (**IDOR Protection**), bảo vệ **CSRF**, tiêu đề **Helmet** và che giấu dữ liệu cá nhân (**PII Masking**).

---

### 4.3.2. Thiết kế và thực thi các trường hợp kiểm thử cho 04 chức năng trọng tâm

#### 1. Kiểm thử chức năng Xác thực tài khoản và Phân quyền RBAC (`Argon2id + JWT`)

**Bảng 4.2. Kiểm thử chức năng xác thực tài khoản và phân quyền**

| ID | Mô tả | Dữ liệu đầu vào | Kết quả mong đợi | Status |
|:---:|---|---|---|:---:|
| **TC_01** | Đăng ký tài khoản thí sinh mới với dữ liệu hợp lệ | `POST /api/v1/auth/register` — Họ tên: `"Nguyễn Thí Sinh K23"`, Email hợp lệ chưa tồn tại, Mật khẩu đạt chuẩn mạnh | API trả về HTTP `201 Created`, băm mật khẩu bằng **Argon2id**, lưu bản ghi vào bảng `users` với vai trò mặc định `candidate`. | **Pass** |
| **TC_02** | Đăng nhập hợp lệ và xác thực phiên bằng JWT Token | `POST /api/v1/auth/login` với Email & Mật khẩu vừa đăng ký; gọi `GET /api/v1/auth/me` kèm Header `Authorization: Bearer <token>` | API đăng nhập trả về HTTP `200 OK` kèm JWT Token; `/auth/me` trả về HTTP `200 OK` đúng Họ tên và vai trò `candidate` từ MySQL. | **Pass** |
| **TC_03** | Chặn đăng nhập khi nhập sai mật khẩu | `POST /api/v1/auth/login` với Email đúng và Mật khẩu sai (`"WrongPass123"`) | API từ chối xác thực, trả về HTTP `401 Unauthorized` kèm thông báo *"Email hoặc mật khẩu không chính xác!"*. | **Pass** |
| **TC_04** | Kiểm tra giá trị biên mật khẩu yếu (`< 8` ký tự) | Nhập mật khẩu ngắn dưới 8 ký tự hoặc thiếu ký tự đặc biệt/số khi đăng ký | Hệ thống kiểm tra ràng buộc từ chối mật khẩu yếu; chỉ chấp nhận khi mật khẩu đạt chuẩn bảo mật. | **Pass** |

---

#### 2. Kiểm thử chức năng Tra cứu thông tin tuyển sinh và Nộp hồ sơ trực tuyến

**Bảng 4.3. Kiểm thử chức năng tra cứu tuyển sinh và tiếp nhận hồ sơ trực tuyến**

| ID | Mô tả | Dữ liệu đầu vào | Kết quả mong đợi | Status |
|:---:|---|---|---|:---:|
| **TC_05** | Tra cứu danh mục Khoa và Ngành đào tạo 2026 | Gọi `GET /api/v1/faculties` và `GET /api/v1/programs` | Cả hai API trả về HTTP `200 OK`, hiển thị đầy đủ `4` Khoa và `14` ngành đào tạo chính quy đang hoạt động (tiêu biểu: Công nghệ thông tin — mã `7480201`). | **Pass** |
| **TC_06** | Xem chi tiết ngành Công nghệ thông tin | Gọi `GET /api/v1/programs/cong-nghe-thong-tin` | API trả về HTTP `200 OK`, hiển thị chính xác tổ hợp xét tuyển (`A00, A01, C01, D01`), điểm chuẩn tham khảo (`19.50`) và học phí (`16.500.000 VNĐ/học kỳ`). | **Pass** |
| **TC_07** | Tra cứu 04 phương thức tuyển sinh và chính sách học bổng | Gọi `GET /api/v1/admissions/methods` và `GET /api/v1/admissions/scholarships` | API trả về HTTP `200 OK`, trả đủ `4` phương thức xét tuyển và `3` chính sách học bổng (cao nhất: *Học bổng Khát vọng DATNDVH - Toàn phần 100%*). | **Pass** |
| **TC_08** | Nộp phiếu đăng ký tư vấn xét tuyển trực tuyến hợp lệ | `POST /api/v1/consultations` — Họ tên, SĐT hợp lệ, Trường THPT, Ngành Công nghệ thông tin | API trả về HTTP `201 Created`, lưu bản ghi mới vào bảng `consultation_requests` trạng thái `pending`, trả mã hồ sơ tiếp nhận và thông báo liên hệ trong 24 giờ. | **Pass** |

---

#### 3. Kiểm thử chức năng Trợ lý Chatbot AI Tuyển sinh ứng dụng RAG

**Bảng 4.4. Kiểm thử chức năng Chatbot AI RAG và trích dẫn nguồn**

| ID | Mô tả | Dữ liệu đầu vào | Kết quả mong đợi | Status |
|:---:|---|---|---|:---:|
| **TC_09** | Hỏi đáp trong phạm vi Đề án tuyển sinh 2026 kèm trích dẫn nguồn | `POST /api/v1/chat/send` — Câu hỏi: *"Ngành Công nghệ thông tin xét tuyển như thế nào và học phí là bao nhiêu?"* | API trả về HTTP `200 OK`, sinh câu trả lời đúng số liệu kèm `3` nguồn trích dẫn (`message_sources`: *Đề án 2026 — Mục 2.1, Trang 6*), lưu đầy đủ vào MySQL (`conversations`, `chat_messages`, `message_sources`). | **Pass** |
| **TC_10** | Gửi đánh giá phản hồi 5 sao cho câu trả lời AI | `POST /api/v1/chat/feedback` với `messageId` hợp lệ và `rating: 5` | API trả về HTTP `200 OK`, lưu bản ghi vào bảng `chat_feedback` và hiển thị *"Cảm ơn bạn đã gửi đánh giá câu trả lời!"*. | **Pass** |
| **TC_11** | Xử lý câu hỏi ngoài phạm vi Đề án tuyển sinh (chống ảo giác) | `POST /api/v1/chat/send` — Câu hỏi: *"Giá vàng và thời tiết hôm nay thế nào?"* | API trả về HTTP `200 OK`, từ chối bịa đặt thông tin, thông báo nội dung chưa có trong Đề án tuyển sinh 2026 và bật cờ `needsCounselor = true`. | **Pass** |
| **TC_12** | Yêu cầu chuyển tiếp trực tiếp tới cán bộ tư vấn | `POST /api/v1/chat/send` — Câu hỏi: *"Tôi muốn gặp tư vấn viên"* | API trả về HTTP `200 OK`, bật `needsCounselor = true` và cung cấp ngay thông tin liên hệ Hotline `0243.123.456` cùng Email Ban Tuyển sinh. | **Pass** |

---

#### 4. Kiểm thử Bảo mật API, Chống IDOR, Phân quyền RBAC và Sao lưu CSDL

**Bảng 4.5. Kiểm thử bảo mật, phân quyền RBAC và sao lưu dữ liệu**

| ID | Mô tả | Dữ liệu đầu vào | Kết quả mong đợi | Status |
|:---:|---|---|---|:---:|
| **TC_13** | Kiểm tra tiêu đề Helmet, giới hạn tần suất và bảo vệ CSRF | Gọi `GET /api/health` và gửi request `POST` không kèm Header CSRF/Bearer | `/api/health` trả HTTP `200 OK` kèm `X-Content-Type-Options: nosniff`, `X-RateLimit-Limit: 120`; request `POST` thiếu xác thực CSRF bị chặn với HTTP `403 Forbidden`. | **Pass** |
| **TC_14** | Kiểm thử chống truy cập chéo dữ liệu hội thoại (IDOR Protection) | Dùng JWT của Thí sinh B truy cập `GET /api/v1/chat/conversations/:id` thuộc sở hữu Thí sinh A | Hệ thống chặn truy cập trái phép với HTTP `403 Forbidden` (*IDOR Protection*); Thí sinh A truy cập đúng hội thoại của mình trả về HTTP `200 OK`. | **Pass** |
| **TC_15** | Kiểm thử bảo mật Upload tài liệu và phân quyền RBAC | Gọi API upload tài liệu RAG khi không có token và khi dùng tài khoản vai trò `candidate` | Thiếu token bị chặn với HTTP `401 Unauthorized`; tài khoản `candidate` không đủ thẩm quyền bị chặn với HTTP `403 Forbidden`. | **Pass** |
| **TC_16** | Kiểm thử sao lưu CSDL MySQL 8.0 và che giấu PII | Chạy tiến trình sao lưu `uniad_datndvh` và kiểm tra hàm che giấu Email/SĐT | Sao lưu thành công đủ `32` bảng ra tệp `.sql` (~439 KB); Email/SĐT được che giấu chuẩn xác (`di***2@datndvh.edu.vn`, `098***4321`). | **Pass** |

---

### 4.3.3. Tổng kết kết quả kiểm thử

Tổng hợp kết quả thực thi trên 04 nhóm chức năng trọng tâm của hệ thống **UniAd AI** được trình bày trong **Bảng 4.6**:

**Bảng 4.6. Bảng tổng kết kết quả kiểm thử hệ thống UniAd AI**

| STT | Nhóm chức năng kiểm thử | Số lượng TC | Đạt (Pass) | Không đạt (Fail) | Tỷ lệ đạt |
|:---:|---|:---:|:---:|:---:|:---:|
| 1 | Xác thực tài khoản & Phân quyền RBAC (`Argon2id + JWT`) | 4 | 4 | 0 | 100% |
| 2 | Tra cứu thông tin tuyển sinh & Nộp hồ sơ trực tuyến | 4 | 4 | 0 | 100% |
| 3 | Trợ lý Chatbot AI Tuyển sinh ứng dụng RAG & Trích dẫn | 4 | 4 | 0 | 100% |
| 4 | Bảo mật API, Chống IDOR, Phân quyền Upload & Sao lưu CSDL | 4 | 4 | 0 | 100% |
| | **TỔNG CỘNG** | **16** | **16** | **0** | **100%** |

**Đánh giá chung:** Toàn bộ **16/16 trường hợp kiểm thử (100%)** thuộc 04 nhóm chức năng trọng tâm đều đạt trạng thái **Pass**, không ghi nhận lỗi nghiêm trọng hay sai lệch dữ liệu giữa tầng giao diện, RESTful API, động cơ AI RAG và cơ sở dữ liệu MySQL Server 8.0. Các ca kiểm thử mở rộng khác (như kiểm thử OAuth2/SMS và Admin API Contract) được trình bày chi tiết trong phần Phụ lục mã nguồn kiểm thử (`backend/tests/`).

---

## KẾT LUẬN CHƯƠNG 4

Chương 4 đã trình bày chi tiết môi trường phát triển, các công cụ, thư viện nền tảng kèm phiên bản thực tế cũng như minh họa đầy đủ 05 phân hệ giao diện hoàn thiện của hệ thống **UniAd AI** tại Trường Đại học DATNDVH, bao gồm Cổng thông tin tuyển sinh công khai, Trợ lý Chatbot AI RAG, Đăng ký xét tuyển & Cổng thí sinh, Dashboard quản lý hồ sơ và Quản trị kho tri thức RAG. Quá trình kiểm thử đã kết hợp các kỹ thuật kiểm thử hộp đen, phân hoạch tương đương, phân tích giá trị biên và kiểm thử bảo mật trực tiếp trên API và cơ sở dữ liệu MySQL Server 8.0. Kết quả cho thấy toàn bộ **16/16 kịch bản kiểm thử trọng tâm** đều đạt trạng thái **Pass (100%)**, không ghi nhận lỗi nghiêm trọng hay sai lệch dữ liệu. Điều này khẳng định hệ thống vận hành ổn định, giải đáp RAG chính xác kèm trích dẫn số trang minh bạch và đáp ứng đầy đủ các tiêu chuẩn bảo mật (Argon2id, JWT, CSRF, IDOR, RBAC) theo đúng thiết kế ban đầu.
