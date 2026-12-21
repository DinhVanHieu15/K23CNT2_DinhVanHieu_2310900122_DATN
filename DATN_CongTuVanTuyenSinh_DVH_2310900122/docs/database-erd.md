# THIẾT KẾ CƠ SỞ DỮ LIỆU — UNIAD AI (MYSQL 8.0)

> **Dự án**: UniAd AI — Website tích hợp Chatbot AI Tư vấn Tuyển sinh Đại học  
> **Hệ quản trị**: MySQL Server 8.0 (Tương thích 100% với MySQL Workbench)  
> **Sinh viên thực hiện**: Đinh Văn Hiếu (2310900122) — K23CNT2  

---

## 1. SƠ ĐỒ THỰC THỂ LIÊN KẾT (MERMAID ERD)

```mermaid
erDiagram
    users ||--o{ social_accounts : "có"
    users ||--o{ password_reset_tokens : "sở hữu"
    users ||--o{ email_verification_tokens : "sở hữu"
    users ||--o{ consultation_assignments : "được phân công"
    users ||--o{ consultation_notes : "ghi chép"
    users ||--o{ conversations : "tham gia"
    users ||--o{ audit_logs : "thực hiện"

    faculties ||--o{ programs : "quản lý"
    admission_years ||--o{ program_admission_methods : "áp dụng"
    programs ||--o{ program_admission_methods : "xét tuyển qua"
    admission_methods ||--o{ program_admission_methods : "thuộc"
    programs ||--o{ tuition_policies : "quy định học phí"
    admission_years ||--o{ scholarships : "ban hành"

    programs ||--o{ consultation_requests : "đăng ký vào"
    consultation_requests ||--o{ consultation_assignments : "giao cho"
    consultation_requests ||--o{ consultation_notes : "có lịch sử tư vấn"

    news_categories ||--o{ news_articles : "chứa"
    
    conversations ||--o{ chat_messages : "gồm các tin nhắn"
    chat_messages ||--o{ message_sources : "trích dẫn bằng chứng"
    chat_messages ||--o{ chat_feedback : "nhận đánh giá"

    knowledge_documents ||--o{ document_chunks_metadata : "được chia nhỏ thành"
    knowledge_documents ||--o{ ingestion_jobs : "lập chỉ mục qua"

    users {
        int id PK
        string email UK
        string password_hash
        string full_name
        string phone
        string avatar_url
        string role "admin, staff_admissions, editor, candidate"
        boolean is_active
        boolean email_verified
        int token_version
        datetime created_at
        datetime updated_at
    }

    faculties {
        int id PK
        string code UK "Mã khoa, ví dụ: CNTT, TKDH"
        string name "Tên khoa"
        string slug UK
        text description
        string dean_name "Trưởng khoa"
        string contact_email
        string contact_phone
        boolean is_active
    }

    programs {
        int id PK
        int faculty_id FK
        string code UK "Mã ngành: 7480201"
        string name "Tên ngành: Công nghệ thông tin"
        string slug UK
        string degree_level "Đại học chính quy"
        int duration_years "Thời gian đào tạo: 3.5 - 4 năm"
        text summary
        longtext full_content
        string career_opportunities
        boolean is_active
    }

    admission_years {
        int id PK
        int year UK "Ví dụ: 2026"
        string title "Tuyển sinh Đại học chính quy 2026"
        date start_date
        date end_date
        boolean is_current "Năm hiện hành"
    }

    admission_methods {
        int id PK
        string code UK "PT1, PT2, PT3, PT4"
        string name "Xét điểm thi THPT / Xét học bạ / Xét ĐGNL"
        text description
        boolean is_active
    }

    program_admission_methods {
        int id PK
        int program_id FK
        int admission_method_id FK
        int admission_year_id FK
        string subject_combinations "A00, A01, C01, D01"
        decimal benchmark_score "Điểm chuẩn năm trước hoặc điểm sàn"
        int quota "Chỉ tiêu ngành"
        text admission_criteria "Tiêu chí phụ"
    }

    tuition_policies {
        int id PK
        int program_id FK
        int admission_year_id FK
        decimal tuition_per_semester "Học phí theo học kỳ (VNĐ)"
        decimal tuition_per_credit "Học phí theo tín chỉ (VNĐ)"
        string note "Chính sách cam kết không tăng quá X%"
    }

    scholarships {
        int id PK
        int admission_year_id FK
        string title "Học bổng Khát vọng ĐH Nguyễn Trãi"
        decimal scholarship_value "Giá trị học bổng"
        string percentage "50%, 100%"
        int total_slots "Số suất"
        text conditions "Điều kiện đạt học bổng"
    }

    consultation_requests {
        int id PK
        int candidate_user_id FK "nullable nếu khách vãng lai"
        string candidate_name
        string candidate_phone
        string candidate_email
        string high_school "Trường THPT"
        string province "Tỉnh / Thành phố"
        int interested_program_id FK
        int interested_method_id FK
        string status "pending, in_progress, contacted, enrolled, cancelled"
        text notes "Ghi chú của thí sinh"
        datetime created_at
        datetime updated_at
    }

    consultation_assignments {
        int id PK
        int consultation_request_id FK
        int staff_id FK "Cán bộ tuyển sinh phụ trách"
        datetime assigned_at
        string status "assigned, accepted, completed"
    }

    consultation_notes {
        int id PK
        int consultation_request_id FK
        int staff_id FK
        text content "Nội dung cuộc gọi tư vấn"
        string call_result "Đã tư vấn, Hẹn gọi lại, Không bắt máy, Chốt nộp học bạ"
        datetime created_at
    }

    conversations {
        string id PK "UUID"
        int user_id FK "nullable"
        string session_cookie_id "Dành cho khách chưa đăng nhập"
        string channel "website, widget"
        string title "Tiêu đề hội thoại"
        string status "active, resolved, escalated_to_staff"
        datetime created_at
        datetime updated_at
    }

    chat_messages {
        string id PK "UUID"
        string conversation_id FK
        string sender "candidate, bot, staff"
        string sender_name
        text content
        datetime created_at
    }

    message_sources {
        int id PK
        string message_id FK
        string document_name "Đề án tuyển sinh NTU 2026"
        string section_title "Mục 2.1: Phương thức xét tuyển học bạ"
        int page_number "Trang 12"
        string source_url "URL công khai"
        text citation_text "Đoạn trích dẫn nguyên văn"
        float confidence_score "Độ tin cậy"
    }

    chat_feedback {
        int id PK
        string message_id FK
        int rating "1 (Dislike) hoặc 5 (Like)"
        string reason "Thông tin hữu ích / Trả lời sai điểm chuẩn"
        datetime created_at
    }

    knowledge_documents {
        int id PK
        string title "Đề án tuyển sinh Đại học Nguyễn Trãi 2026"
        string file_path "Đường dẫn file lưu trữ PDF/DOCX"
        string file_hash "SHA256 để chống trùng lặp"
        int admission_year_id FK
        string status "uploaded, processing, indexed, error, archived"
        int total_chunks
        datetime uploaded_at
    }

    document_chunks_metadata {
        int id PK
        int document_id FK
        string vector_point_id "ID tương ứng trong Vector DB (Qdrant/Chroma)"
        int chunk_index
        text chunk_text
        string section_title
        int page_number
    }
```

---

## 2. CHI TIẾT TỪNG NHÓM BẢNG VÀ CHỈ MỤC (INDEXING)

### 2.1. Nhóm Xác thực & Phân quyền (Authentication & Authorization)
1. **`users`**:
   - `id`: INT AUTO_INCREMENT PRIMARY KEY.
   - `email`: VARCHAR(255) NOT NULL UNIQUE (Có Index tìm kiếm nhanh).
   - `password_hash`: VARCHAR(255) NULL (Lưu hash bằng Argon2id. Nếu đăng nhập hoàn toàn bằng Google/Facebook thì NULL).
   - `full_name`: VARCHAR(150) NOT NULL.
   - `phone`: VARCHAR(20) NULL (INDEX).
   - `avatar_url`: VARCHAR(500) DEFAULT NULL.
   - `role`: ENUM('admin', 'staff_admissions', 'editor', 'candidate') DEFAULT 'candidate'.
   - `is_active`: TINYINT(1) DEFAULT 1.
   - `email_verified`: TINYINT(1) DEFAULT 0.
   - `token_version`: INT DEFAULT 0 (Dùng để thu hồi token toàn bộ phiên khi đổi mật khẩu).
   - `created_at`, `updated_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP.

2. **`social_accounts`**:
   - `id`: INT AUTO_INCREMENT PRIMARY KEY.
   - `user_id`: INT NOT NULL, FOREIGN KEY REFERENCES users(id) ON DELETE CASCADE.
   - `provider`: ENUM('google', 'facebook', 'github') NOT NULL.
   - `provider_id`: VARCHAR(255) NOT NULL.
   - UNIQUE INDEX (`provider`, `provider_id`).

3. **`password_reset_tokens`**:
   - `id`: INT AUTO_INCREMENT PRIMARY KEY.
   - `user_id`: INT NOT NULL, FOREIGN KEY REFERENCES users(id) ON DELETE CASCADE.
   - `token_hash`: VARCHAR(255) NOT NULL UNIQUE.
   - `code_hash`: VARCHAR(255) NULL (Mã OTP 6 số).
   - `expires_at`: DATETIME NOT NULL.
   - `is_used`: TINYINT(1) DEFAULT 0.

### 2.2. Nhóm Tuyển sinh & Đào tạo (Admissions & Academic Programs)
1. **`faculties` (Khoa đào tạo)**:
   - Đại diện các khoa của ĐH Nguyễn Trãi: Khoa CNTT, Khoa Thiết kế & Nghệ thuật, Khoa Kinh tế & Quản trị, Khoa Ngôn ngữ & Văn hóa quốc tế...
   - Có mã khoa, tên khoa, giới thiệu, thông tin liên hệ.
2. **`programs` (Ngành đào tạo)**:
   - Liên kết N-1 với `faculties`.
   - Lưu trữ: Mã ngành (ví dụ: 7480201), Tên ngành (Công nghệ thông tin), Thời gian đào tạo, Chuẩn đầu ra, Cơ hội việc làm, Mức lương tham khảo sau ra trường.
3. **`admission_years` (Năm tuyển sinh)**:
   - Lưu năm học (2025, 2026, 2027), cờ `is_current` xác định năm tuyển sinh trọng tâm đang mở cổng.
4. **`admission_methods` (Phương thức xét tuyển)**:
   - PT1: Xét điểm thi tốt nghiệp THPT.
   - PT2: Xét kết quả học bạ THPT.
   - PT3: Xét tuyển thẳng theo quy định của Bộ GD&ĐT.
   - PT4: Xét kết quả kỳ thi Đánh giá năng lực của ĐHQGHN hoặc ĐHQG-HCM.
5. **`program_admission_methods` (Chi tiết xét tuyển theo ngành và năm)**:
   - Khóa ngoại liên kết `programs`, `admission_methods`, `admission_years`.
   - Lưu trữ: Tổ hợp môn xét tuyển (A00, A01, C01, D01), Điểm chuẩn năm trước, Điểm nhận hồ sơ (điểm sàn), Chỉ tiêu tuyển sinh.
6. **`tuition_policies` & `scholarships` (Học phí và Học bổng)**:
   - Biểu phí minh bạch: Học phí học kỳ, học phí tín chỉ, cam kết lộ trình tài chính.
   - Chính sách học bổng: Tiêu chí xét nhận (Điểm thi THPT, Học sinh giỏi cấp tỉnh/quốc gia, chứng chỉ IELTS).

### 2.3. Nhóm Hồ sơ Tư vấn Tuyển sinh (Consultation Pipeline)
1. **`consultation_requests`**:
   - Nhận yêu cầu từ form trực tuyến trên website hoặc từ nút "Gặp tư vấn viên" trong chatbot.
   - Lưu thông tin thí sinh: Họ tên, SĐT, Email, Tỉnh thành, Trường cấp 3, Ngành quan tâm, Điểm dự kiến.
   - Trạng thái vòng đời: `pending` (Mới) -> `assigned` (Đã giao cán bộ) -> `contacted` (Đã gọi tư vấn) -> `enrolled` (Đã nộp học bạ/nhập học) -> `cancelled` (Hủy/Không liên lạc được).
2. **`consultation_assignments` & `consultation_notes`**:
   - Ghi nhận lịch sử làm việc của cán bộ tuyển sinh, lưu nhật ký cuộc gọi để đo lường KPI và chăm sóc chu đáo.

### 2.4. Nhóm Chatbot AI, Lịch sử & Trích dẫn Nguồn (RAG Audit & Feedback)
1. **`conversations` & `chat_messages`**:
   - Lưu lịch sử trao đổi của người dùng với Chatbot AI.
   - Hỗ trợ cả người dùng ẩn danh (qua signed cookie session) và người dùng đã đăng nhập (qua `user_id`).
2. **`message_sources` (Trích dẫn bằng chứng RAG)**:
   - **Bắt buộc** theo yêu cầu đề bài: Mỗi câu trả lời của AI đều gắn liền với bằng chứng trích xuất từ tài liệu tuyển sinh chính thức (tên tài liệu, chương mục, số trang, đường link, câu trích dẫn).
3. **`chat_feedback`**:
   - Người dùng đánh giá Like/Dislike cho từng câu trả lời của AI, cung cấp phản hồi giúp cải thiện prompt và chất lượng tri thức.

---

## 3. KHẢ NĂNG TÁI LẬP VÀ MIGRATION TRÊN MYSQL WORKBENCH
- Hệ cơ sở dữ liệu này được định nghĩa thông qua file **Prisma Schema (`prisma/schema.prisma`)** và script **SQL DDL nguyên bản (`prisma/migrations/init.sql`)**.
- Sinh viên có thể chạy lệnh sinh database tự động trong 1 dòng lệnh hoặc mở MySQL Workbench chạy file `.sql` để tạo trọn vẹn bảng, quan hệ khóa ngoại, và sinh diagram ERD bằng tính năng **Database -> Reverse Engineer** của MySQL Workbench để đưa vào báo cáo tốt nghiệp.
