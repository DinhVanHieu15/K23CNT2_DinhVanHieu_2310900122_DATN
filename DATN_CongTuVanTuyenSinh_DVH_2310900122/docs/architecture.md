# BẢN ĐỒ KIẾN TRÚC HỆ THỐNG — UNIAD AI

> **Dự án**: UniAd AI — Website tích hợp Chatbot AI Tư vấn Tuyển sinh Đại học  
> **Sinh viên thực hiện**: Đinh Văn Hiếu (Mã SV: 2310900122) — Lớp K23CNT2  
> **Đồ án tốt nghiệp**: Cử nhân Công nghệ Thông tin  
> **Giai đoạn**: Giai đoạn 1 — Khảo sát, Đánh giá và Thiết kế Kiến trúc  

---

## 1. KHẢO SÁT HIỆN TRẠNG (AS-IS ARCHITECTURE)

Qua kiểm tra trực tiếp toàn bộ source code, git history và cấu hình môi trường, hiện trạng dự án như sau:

### 1.1. Nguồn gốc Codebase
- Dự án trước đây từng có mã nguồn Python FastAPI (`backend/main.py`, `backend/rag.py`, `backend/data_nguyen_trai.txt`) với ChromaDB và Gemini API cho Đại học Nguyễn Trãi (NTU).
- Sau commit `75aa3ce`, dự án được thay thế bằng template Full-Stack mang tên `dht-chatai` (Express + React + MongoDB).
- Template hiện tại được thiết kế như một nền tảng SaaS bán phần mềm chatbot CSKH doanh nghiệp đa kênh (Website LiveChat, Facebook Messenger, Zalo OA, phân gói Starter/Pro/Enterprise, nạp tiền ngân hàng VietQR).

### 1.2. Công nghệ Frontend Hiện tại
- **Framework**: React 19.2.8, TypeScript 6.0.2, Vite 8.3.0.
- **Styling**: Tailwind CSS v4.3.3 (`@tailwindcss/vite`).
- **Routing**: `react-router-dom` v7.18.3.
- **Form & Validation**: `react-hook-form` v7.87.0, `zod` v4.6.2, `@hookform/resolvers` v5.9.1.
- **Icons**: `lucide-react` v1.44.0.
- **State Management**: `AppContext.tsx` (quản lý Auth, Socket, Active Conversation, Theme).
- **Hiện trạng giao diện**:
  - Landing page bán gói SaaS CSKH doanh nghiệp (`src/pages/index.tsx`).
  - Giao diện Admin/Agent: Quản trị hộp thư hội thoại (`InboxPage`), danh sách khách hàng (`ChannelCustomersPage`), Bot Flow Builder kéo thả (`BotBuilderPage`), Quản lý tài liệu/FAQ thô sơ (`KnowledgeBasePage`), Thống kê tin nhắn (`AnalyticsPage`), Nạp tiền/Gói cước (`PricingPage`, `UserBillingAnalytics`).
  - **Chưa có**: Giao diện cổng thông tin tuyển sinh đại học (Trang giới thiệu trường NTU, tra cứu ngành đào tạo, phương thức xét tuyển, biểu phí học phí & học bổng, form nộp hồ sơ đăng ký tư vấn trực tuyến cho thí sinh).

### 1.3. Công nghệ Backend & Cơ sở dữ liệu Hiện tại
- **Runtime & Framework**: Node.js, Express v5.2.1, TypeScript (`tsx`).
- **Cơ sở dữ liệu**: Đang dùng **MongoDB qua Mongoose** (`mongoose` 9.10.1). Khi không có MongoDB connection thì fallback mảng nhớ tạm trong RAM (`memoryFaqs`, `memoryDocs`).
- **Authentication**: Rất hoàn chỉnh và bảo mật cao:
  - Argon2id hash mật khẩu.
  - JWT token (Access token 15 phút, Refresh token 7 ngày).
  - Social OAuth (Google, Facebook, GitHub) với cơ chế one-time login ticket an toàn chống rò rỉ token qua URL.
  - Quên mật khẩu gửi OTP 6 số qua Gmail SMTP (Nodemailer).
- **Realtime**: Socket.IO v4.8.4 đồng bộ tin nhắn 2 chiều.
- **AI Service hiện tại**: Nằm cục bộ trong `server/src/services/aiService.ts`. Chỉ sử dụng thuật toán tìm kiếm từ khóa chuỗi đơn giản (Keyword match) trên tiêu đề tài liệu và FAQ, sau đó ghép prompt gửi trực tiếp sang Google Gemini API (`@google/genai` với model `gemini-3.6-flash`). Chưa có vector database, chưa có chunking hay embedding thực thụ.

### 1.4. Môi trường Máy chủ Thực tế của Sinh viên
- **Hệ điều hành**: Windows 11.
- **Python**: Đã cài đặt `Python 3.14.2`.
- **MySQL**: Dịch vụ Windows `MYSQL80` (MySQL Server 8.0) đang **RUNNING** trên máy!
- **MySQL Workbench**: Đã cài đặt phiên bản 8.0 tại `C:\Program Files\MySQL\MySQL Workbench 8.0`.
- **Node.js / npm**: Đang hoạt động tốt.

---

## 2. KIẾN TRÚC MỤC TIÊU UNIAD AI (TO-BE ARCHITECTURE)

Hệ thống được chuyển đổi và nâng cấp toàn diện thành **UniAd AI — Cổng thông tin Tuyển sinh & Chatbot AI Thông minh** phục vụ tuyển sinh Đại học Nguyễn Trãi (NTU), đảm bảo tính thực tế, chạy thật và đủ tiêu chuẩn bảo vệ đồ án tốt nghiệp xuất sắc.

```
                           [ NGƯỜI DÙNG / TRÌNH DUYỆT ]
      +--------------------------------+---------------------------------+
      | Thí sinh, Phụ huynh (Công khai)| Cán bộ Tuyển sinh & QTV (Admin) |
      +--------------------------------+---------------------------------+
                                       |
                                       v
         +-------------------------------------------------------------+
         |                       FRONTEND (SPA)                        |
         |  React 19 + TypeScript + Vite + Tailwind CSS v4 + Motion    |
         |  - Cổng tuyển sinh: Trang chủ, Ngành học, Học phí, Tin tức  |
         |  - Chatbot Widget RAG & Trang Chatbot tuyển sinh AI          |
         |  - Form đăng ký xét tuyển & Theo dõi trạng thái tư vấn      |
         |  - Portal Admin & CSKH: Quản lý hồ sơ, RAG Data, Báo cáo    |
         +-------------------------------------------------------------+
                                       |
                           REST API /api/v1/ & WSS
                                       |
                                       v
         +-------------------------------------------------------------+
         |                    BACKEND CHÍNH (NODE.JS)                  |
         |  Express 5 + TypeScript + Prisma ORM (kết nối MySQL)        |
         |  - Auth Module: JWT, Argon2id, OAuth Google/Facebook        |
         |  - Admissions Module: Khoa, Ngành, Điểm chuẩn, Phương thức  |
         |  - Consultation Module: Tiếp nhận hồ sơ, Phân công tư vấn   |
         |  - Content Module: Tin tức tuyển sinh, FAQs, Banner         |
         |  - Chat Gateway: Lưu hội thoại, trung chuyển câu hỏi AI     |
         +-------------------------------------------------------------+
                         |                              |
                 Prisma / SQL Driver            HTTP REST / gRPC
                         |                              |
                         v                              v
         +-------------------------------+  +--------------------------+
         |     MYSQL SERVER 8.0          |  |     AI RAG SERVICE       |
         |  (Service MYSQL80 & Workbench)|  |  Python FastAPI / Node   |
         |  - users, social_accounts     |  |  - LangChain / RAG Core  |
         |  - faculties, programs        |  |  - Text Chunker          |
         |  - admission_years, methods   |  |  - Embedding Engine      |
         |  - consultation_requests      |  |  - Qdrant / Vector Store |
         |  - news_articles, faqs        |  |  - Gemini 2.5 / Flash    |
         |  - conversations, messages    |  |  - Citation Generator    |
         +-------------------------------+  +--------------------------+
```

### 2.1. Phân Tầng Hệ Thống (System Layers)

#### Tầng 1: Giao diện Người dùng (Presentation Layer - Frontend)
- **Công nghệ**: React 19 + TypeScript + Vite + Tailwind CSS v4 + Motion for React.
- **Khu vực công khai (Public Portal)**:
  - Header chuẩn đại học, Mega menu đa cấp: Trang chủ, Giới thiệu, Tuyển sinh 2026, Ngành đào tạo, Học phí - Học bổng, Tin tức, Hướng dẫn đăng ký xét tuyển.
  - Form nộp hồ sơ xét tuyển trực tuyến & Đăng ký tư vấn trực tiếp.
  - Chatbot tuyển sinh thông minh (docked widget ở góc phải + trang `/chat` toàn màn hình) có streaming, gợi ý câu hỏi, trích dẫn nguồn tài liệu tuyển sinh rõ ràng, nút chuyển sang tư vấn viên thật.
- **Khu vực Thí sinh (Candidate Portal)**:
  - Đăng nhập/Đăng ký qua Email, Google, Facebook.
  - Xem và quản lý lịch sử các câu hỏi đã hỏi Chatbot.
  - Theo dõi tiến độ hồ sơ đăng ký tư vấn tuyển sinh (Chờ xử lý, Đang liên hệ, Đã nhận học bạ, Đã trúng tuyển).
- **Khu vực Quản trị & Nghiệp vụ (Staff/Admin Dashboard)**:
  - Bàn làm việc cán bộ tư vấn tuyển sinh (Inbox đa kênh, danh sách thí sinh cần gọi, ghi chú tư vấn, chuyển trạng thái).
  - Quản trị tuyển sinh: Quản lý Khoa, Ngành học, Mã xét tuyển, Tổ hợp môn, Chỉ tiêu, Điểm chuẩn từng năm, Học phí, Học bổng.
  - Quản trị Tri thức RAG: Tải lên Đề án tuyển sinh, Quy chế đào tạo (PDF, DOCX) -> Kích hoạt quy trình chia nhỏ (chunking) và lập chỉ mục Vector.
  - Báo cáo thống kê: Số lượng thí sinh quan tâm theo ngành, tỷ lệ chuyển đổi, báo cáo câu hỏi chatbot thường gặp, audit log.

#### Tầng 2: Nghiệp vụ & API (Application / Backend Layer)
- **Công nghệ**: Node.js 22+ + Express 5 + TypeScript.
- **Cấu trúc module hóa**:
  - `modules/auth`: Đăng ký, đăng nhập, JWT, Social OAuth (Google, Facebook), xác thực email OTP, đổi mật khẩu.
  - `modules/admissions`: CRUD Khoa, Ngành học, Năm tuyển sinh, Phương thức xét tuyển, Tổ hợp môn, Học phí, Học bổng.
  - `modules/consultations`: Tiếp nhận đăng ký tư vấn, phân công cán bộ tuyển sinh phụ trách, lưu ghi chú cuộc gọi, gửi thông báo email cho thí sinh.
  - `modules/content`: Quản lý danh mục tin tức, bài viết tuyển sinh, sự kiện tư vấn, câu hỏi FAQ công khai.
  - `modules/chat`: Quản lý hội thoại của người dùng, tích hợp Socket.IO realtime, gọi AI RAG Engine để sinh câu trả lời có trích dẫn.
  - `modules/knowledge`: Quản lý tài liệu nguồn (Đề án tuyển sinh NTU), theo dõi tiến trình ingestion.
  - `modules/analytics`: Thống kê số liệu tuyển sinh, lượng tương tác bot, tỷ lệ hài lòng của thí sinh.

#### Tầng 3: Cơ sở dữ liệu Quan hệ (Relational Database Layer)
- **Hệ quản trị**: **MySQL Server 8.0** (chạy trên dịch vụ Windows `MYSQL80` hiện có của sinh viên, xem và quản trị trực quan qua **MySQL Workbench 8.0**).
- **ORM / Migration**: **Prisma ORM** (hoặc TypeORM/Kysely kết hợp mysql2). Prisma là lựa chọn tối ưu nhất cho đồ án tốt nghiệp vì:
  - Hỗ trợ TypeScript type-safety 100%.
  - Tự động sinh file migration SQL lưu vết chuẩn chỉ.
  - Tương thích hoàn hảo với MySQL 8.0 và hiển thị schema trực quan qua Prisma Studio và MySQL Workbench.
  - Dễ dàng thay thế lớp Mongoose cũ mà không làm gián đoạn nghiệp vụ.

#### Tầng 4: Trí tuệ Nhân tạo & RAG (AI & Retrieval-Augmented Generation Layer)
- **Kiến trúc**: Dịch vụ RAG thông minh kết hợp Vector Database và LLM.
- **Vector Database**: **Qdrant** (hoặc ChromaDB / PGVector) lưu trữ vector embeddings của Đề án tuyển sinh.
- **Embedding Model**: Model hỗ trợ tiếng Việt xuất sắc (như `text-embedding-004` của Google hoặc mô hình HuggingFace tiếng Việt).
- **LLM Engine**: Google Gemini API (`gemini-2.5-flash` / `gemini-3.6-flash`) với System Prompt Guardrails nghiêm ngặt:
  - Chỉ trả lời dựa trên tài liệu tuyển sinh chính thức của Trường Đại học Nguyễn Trãi.
  - Tuyệt đối không bịa đặt điểm chuẩn, học phí khi không có tài liệu chứng minh.
  - Trích dẫn cụ thể tên tài liệu, điều khoản, năm áp dụng.
  - Tự động đề xuất thí sinh để lại thông tin tư vấn khi câu hỏi vượt quá phạm vi dữ liệu.

---

## 3. PHÂN TÍCH SO SÁNH GIỮA CODE CŨ VÀ HỆ THỐNG MỤC TIÊU

| Tiêu chí | Hệ thống cũ (`dht-chatai`) | Hệ thống mục tiêu UniAd AI |
|---|---|---|
| **Mục đích** | Bán phần mềm Chatbot CSKH doanh nghiệp (SaaS) | Cổng thông tin Tuyển sinh & Chatbot AI ĐH Nguyễn Trãi |
| **Cơ sở dữ liệu** | MongoDB (Mongoose) | **MySQL Server 8.0** (MySQL Workbench + Prisma ORM) |
| **Dữ liệu nghiệp vụ** | Gói cước (Starter/Pro), VietQR nạp tiền, mock shop | Khoa, Ngành học NTU, Phương thức xét tuyển, Học bổng, Hồ sơ tư vấn |
| **Cơ chế AI** | Tìm kiếm từ khóa đơn giản (Keyword match) | **RAG chuyên sâu**: Chunking tài liệu -> Vector Store -> LLM + Citations |
| **Đối tượng người dùng** | Doanh nghiệp mua phần mềm CSKH | Thí sinh, Phụ huynh, Cán bộ tuyển sinh, Biên tập viên, Quản trị viên |
| **Trang công khai** | 1 trang Landing Page bán phần mềm | Bộ trang trường ĐH: Giới thiệu, Tuyển sinh, Ngành học, Tin tức, Form tư vấn |
| **Xác thực** | Argon2 + JWT + OAuth Google/FB/GitHub | Kế thừa trọn vẹn, mở rộng phân quyền RBAC tuyển sinh đại học |
| **Độ hoàn thiện đồ án** | Code phân mảnh giữa 2 thư mục model, lệch đề tài | Chuẩn mực đề cương Đồ án Tốt nghiệp CNTT, chạy thực tế, bảo vệ tự tin |
