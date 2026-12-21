# 3.4.1. DANH SÁCH CẤU TRÚC TOÀN BỘ 32 BẢNG CƠ SỞ DỮ LIỆU (`uniad_datndvh`)

> **Hệ quản trị CSDL**: MySQL Server 8.0 (`InnoDB`, `utf8mb4_unicode_ci`, chuẩn hóa 3NF)  
> **Cấu trúc chuẩn 4 cột**: `Tên trường` | `Kiểu dữ liệu` | `Ràng buộc` | `Mô tả`  
> **Đánh số liên tục sau Bảng 3.4 (Mục 3.3.1)**: Từ **Bảng 3.5** đến **Bảng 3.36** (đầy đủ 32/32 bảng từ tệp `uniad_datndvh.sql`)

---

## PHẦN 1: NHÓM BẢNG TÀI KHOẢN & XÁC THỰC (USERS & AUTHENTICATION)

**Bảng 3.5. Cấu trúc bảng `users` (Quản lý tài khoản người dùng & phân quyền RBAC)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh duy nhất tự tăng của người dùng |
| `email` | `VARCHAR(191)` | Not Null, Unique | Địa chỉ email dùng để đăng nhập |
| `password_hash` | `VARCHAR(255)` | Nullable | Mật khẩu đã băm một chiều bằng thuật toán Argon2id (`NULL` với tài khoản OAuth) |
| `full_name` | `VARCHAR(150)` | Not Null | Họ và tên đầy đủ của người dùng |
| `phone` | `VARCHAR(20)` | Nullable, Index | Số điện thoại liên hệ |
| `avatar_url` | `VARCHAR(500)` | Default URL | Đường dẫn ảnh đại diện |
| `role` | `ENUM` | Enum: admin, staff_admissions, editor, candidate; Default: candidate; Index | Vai trò phân quyền truy cập hệ thống (RBAC) |
| `dob` | `DATE` | Nullable | Ngày sinh thí sinh |
| `gender` | `ENUM` | Enum: male, female, other; Default: male | Giới tính người dùng |
| `identity_card` | `VARCHAR(20)` | Nullable | Số CMND/CCCD của thí sinh |
| `province` | `VARCHAR(100)` | Nullable | Tỉnh/Thành phố thường trú |
| `district` | `VARCHAR(100)` | Nullable | Quận/Huyện thường trú |
| `address` | `VARCHAR(255)` | Nullable | Địa chỉ thường trú chi tiết |
| `high_school` | `VARCHAR(255)` | Nullable | Tên trường THPT đã học |
| `graduation_year` | `INT` | Nullable, Default: 2026 | Năm tốt nghiệp THPT |
| `priority_area` | `VARCHAR(20)` | Nullable, Default: KV3 | Khu vực ưu tiên xét tuyển (`KV1`, `KV2-NT`, `KV2`, `KV3`) |
| `priority_group` | `VARCHAR(50)` | Nullable, Default: Không | Đối tượng ưu tiên xét tuyển |
| `is_active` | `BOOLEAN` | Default: true | Trạng thái hoạt động của tài khoản (mở/khóa) |
| `email_verified` | `BOOLEAN` | Default: false | Trạng thái đã xác thực địa chỉ email |
| `token_version` | `INT` | Default: 0 | Phiên bản token dùng thu hồi JWT khi đổi mật khẩu hoặc đăng xuất |
| `deleted_at` | `DATETIME` | Nullable, Index | Thời điểm xóa mềm (Soft Delete) bảo vệ dữ liệu lịch sử |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm khởi tạo bản ghi |
| `updated_at` | `DATETIME` | Auto (On Update Timestamp) | Thời điểm cập nhật gần nhất |

---

**Bảng 3.6. Cấu trúc bảng `social_accounts` (Liên kết tài khoản mạng xã hội OAuth2)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh duy nhất của bản ghi liên kết |
| `user_id` | `INT` | Not Null, Foreign Key -> `users(id)`, On Delete Cascade | Liên kết tới tài khoản người dùng sở hữu |
| `provider` | `ENUM` | Not Null; Enum: google, facebook, github; Unique(provider, provider_id) | Nhà cung cấp dịch vụ xác thực OAuth2 |
| `provider_id` | `VARCHAR(191)` | Not Null; Unique(provider, provider_id) | Mã định danh tài khoản từ phía nhà cung cấp |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm thực hiện liên kết tài khoản |

---

**Bảng 3.7. Cấu trúc bảng `email_verification_tokens` (Quản lý mã xác minh email)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh duy nhất của mã xác minh |
| `user_id` | `INT` | Not Null, Foreign Key -> `users(id)`, On Delete Cascade | Người dùng cần xác minh email |
| `token_hash` | `VARCHAR(191)` | Not Null, Unique | Chuỗi token xác minh đã băm SHA-256 |
| `code_hash` | `VARCHAR(191)` | Nullable | Mã OTP xác minh dạng băm bảo mật |
| `expires_at` | `DATETIME` | Not Null | Thời điểm hết hạn hiệu lực của mã |
| `is_used` | `BOOLEAN` | Default: false | Đánh dấu mã đã được sử dụng hay chưa |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm phát hành mã xác minh |

---

**Bảng 3.8. Cấu trúc bảng `password_reset_tokens` (Quản lý mã đặt lại mật khẩu)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh duy nhất của yêu cầu đặt lại mật khẩu |
| `user_id` | `INT` | Not Null, Foreign Key -> `users(id)`, On Delete Cascade | Tài khoản yêu cầu khôi phục mật khẩu |
| `token_hash` | `VARCHAR(191)` | Not Null, Unique | Chuỗi token khôi phục đã băm SHA-256 |
| `code_hash` | `VARCHAR(191)` | Nullable | Mã OTP 6 số dạng băm bảo mật |
| `expires_at` | `DATETIME` | Not Null | Thời điểm hết hạn liên kết đặt lại mật khẩu |
| `is_used` | `BOOLEAN` | Default: false | Trạng thái đã sử dụng mã hay chưa |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm tạo yêu cầu đặt lại mật khẩu |

---

**Bảng 3.9. Cấu trúc bảng `user_sessions` (Quản lý phiên đăng nhập & thiết bị)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `VARCHAR(64)` | Primary Key | Mã định danh UUID của phiên đăng nhập |
| `user_id` | `INT` | Not Null, Foreign Key -> `users(id)`, On Delete Cascade, Index | Tài khoản sở hữu phiên làm việc |
| `refresh_token_hash` | `VARCHAR(191)` | Not Null | Chuỗi JWT Refresh Token đã băm bảo mật |
| `ip_address` | `VARCHAR(50)` | Nullable | Địa chỉ IP của thiết bị đăng nhập |
| `user_agent` | `TEXT` | Nullable | Thông tin trình duyệt và hệ điều hành truy cập |
| `is_revoked` | `BOOLEAN` | Default: false | Cờ thu hồi phiên làm việc khi đăng xuất |
| `expires_at` | `DATETIME` | Not Null, Index | Thời điểm hết hạn phiên đăng nhập |
| `last_activity_at` | `DATETIME` | Auto (On Update Timestamp) | Thời điểm hoạt động gần nhất trên phiên |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm khởi tạo phiên đăng nhập |

---

## PHẦN 2: NHÓM BẢNG TUYỂN SINH & ĐÀO TẠO (ACADEMIC & ADMISSIONS POLICIES)

**Bảng 3.10. Cấu trúc bảng `faculties` (Quản lý danh mục Khoa đào tạo)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh duy nhất của Khoa |
| `code` | `VARCHAR(50)` | Not Null, Unique | Mã Khoa đào tạo |
| `name` | `VARCHAR(255)` | Not Null | Tên chính thức của Khoa |
| `slug` | `VARCHAR(191)` | Not Null, Unique | Đường dẫn URL thân thiện SEO |
| `description` | `TEXT` | Nullable | Giới thiệu tổng quan về Khoa |
| `dean_name` | `VARCHAR(150)` | Nullable | Họ tên Trưởng khoa |
| `contact_email` | `VARCHAR(191)` | Nullable | Email liên hệ văn phòng Khoa |
| `contact_phone` | `VARCHAR(20)` | Nullable | Số điện thoại liên hệ văn phòng Khoa |
| `is_active` | `BOOLEAN` | Default: true | Trạng thái hiển thị công khai |
| `deleted_at` | `DATETIME` | Nullable, Index | Thời điểm xóa mềm |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm tạo bản ghi |
| `updated_at` | `DATETIME` | Auto (On Update Timestamp) | Thời điểm cập nhật gần nhất |

---

**Bảng 3.11. Cấu trúc bảng `programs` (Quản lý danh mục ngành đào tạo chính quy)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh duy nhất của ngành đào tạo |
| `faculty_id` | `INT` | Not Null, Foreign Key -> `faculties(id)`, On Delete Restrict, Index | Khoa trực tiếp quản lý ngành đào tạo |
| `code` | `VARCHAR(50)` | Not Null, Unique | Mã ngành chuẩn Bộ GD&ĐT (ví dụ: `7480201`) |
| `name` | `VARCHAR(255)` | Not Null | Tên chính thức của ngành đào tạo |
| `slug` | `VARCHAR(191)` | Not Null, Unique | Đường dẫn URL thân thiện SEO |
| `degree_level` | `VARCHAR(100)` | Default: 'Kỹ sư / Cử nhân chính quy' | Trình độ đào tạo và văn bằng tốt nghiệp |
| `duration_years` | `VARCHAR(50)` | Default: '3.5 - 4 năm' | Thời gian đào tạo tiêu chuẩn |
| `summary` | `TEXT` | Nullable | Mô tả tóm tắt tổng quan ngành học |
| `full_content` | `LONGTEXT` | Nullable | Nội dung giới thiệu chi tiết ngành học |
| `curriculum_details` | `LONGTEXT` | Nullable | Chi tiết khung chương trình và học phần |
| `career_opportunities` | `TEXT` | Nullable | Các vị trí việc làm sau khi tốt nghiệp |
| `career_prospects` | `TEXT` | Nullable | Triển vọng phát triển nghề nghiệp |
| `is_active` | `BOOLEAN` | Default: true | Trạng thái đang mở tuyển sinh |
| `deleted_at` | `DATETIME` | Nullable, Index | Thời điểm xóa mềm |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm tạo bản ghi |
| `updated_at` | `DATETIME` | Auto (On Update Timestamp) | Thời điểm cập nhật gần nhất |
| `quota` | `INT` | Nullable, Default: 120 | Chỉ tiêu tuyển sinh dự kiến của ngành |
| `benchmark_score` | `DECIMAL(4,2)` | Nullable, Default: 21.50 | Điểm chuẩn trúng tuyển tham khảo của ngành |

---

**Bảng 3.12. Cấu trúc bảng `admission_years` (Quản lý các năm tuyển sinh)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh kỳ tuyển sinh |
| `year` | `INT` | Not Null, Unique | Năm tuyển sinh (ví dụ: `2026`) |
| `title` | `VARCHAR(255)` | Not Null | Tiêu đề chính thức của kỳ tuyển sinh |
| `start_date` | `DATE` | Nullable | Ngày bắt đầu nhận hồ sơ |
| `end_date` | `DATE` | Nullable | Ngày kết thúc kỳ tuyển sinh |
| `is_current` | `BOOLEAN` | Default: false | Đánh dấu kỳ tuyển sinh hiện hành |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm tạo bản ghi |

---

**Bảng 3.13. Cấu trúc bảng `admission_methods` (Quản lý 04 phương thức tuyển sinh)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh phương thức tuyển sinh |
| `code` | `VARCHAR(50)` | Not Null, Unique | Mã phương thức (`PT1`, `PT2`, `PT3`, `PT4`) |
| `name` | `VARCHAR(255)` | Not Null | Tên phương thức xét tuyển |
| `description` | `TEXT` | Nullable | Mô tả chi tiết điều kiện và quy trình xét tuyển |
| `is_active` | `BOOLEAN` | Default: true | Trạng thái đang áp dụng |

---

**Bảng 3.14. Cấu trúc bảng `program_admission_methods` (Chi tiết phương thức theo ngành & năm)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh bản ghi chi tiết xét tuyển |
| `program_id` | `INT` | Not Null, Foreign Key -> `programs(id)`, On Delete Cascade, Unique(program_id, admission_method_id, admission_year_id) | Ngành đào tạo áp dụng |
| `admission_method_id` | `INT` | Not Null, Foreign Key -> `admission_methods(id)`, On Delete Restrict | Phương thức xét tuyển áp dụng |
| `admission_year_id` | `INT` | Not Null, Foreign Key -> `admission_years(id)`, On Delete Restrict, Index | Năm tuyển sinh áp dụng |
| `subject_combinations` | `VARCHAR(255)` | Not Null | Các tổ hợp môn xét tuyển (`A00, A01, C01, D01...`) |
| `benchmark_score` | `DECIMAL(5,2)` | Nullable, Default: null | Điểm chuẩn trúng tuyển tham khảo |
| `quota` | `INT` | Default: 100 | Chỉ tiêu tuyển sinh phân bổ |
| `admission_criteria` | `TEXT` | Nullable | Ngưỡng đầu vào và tiêu chí phụ |
| `valid_from` | `DATE` | Nullable | Ngày bắt đầu hiệu lực |
| `valid_to` | `DATE` | Nullable | Ngày hết hiệu lực |
| `source_reference` | `VARCHAR(255)` | Nullable | Nguồn trích dẫn số trang trong Đề án tuyển sinh |

---

**Bảng 3.15. Cấu trúc bảng `tuition_policies` (Quản lý chính sách học phí)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh chính sách học phí |
| `program_id` | `INT` | Not Null, Foreign Key -> `programs(id)`, On Delete Cascade | Ngành đào tạo áp dụng biểu phí |
| `admission_year_id` | `INT` | Not Null, Foreign Key -> `admission_years(id)`, On Delete Restrict, Index | Năm tuyển sinh áp dụng |
| `tuition_per_semester` | `DECIMAL(15,2)` | Not Null | Mức học phí dự kiến theo mỗi học kỳ (VNĐ) |
| `tuition_per_credit` | `DECIMAL(15,2)` | Nullable, Default: null | Đơn giá học phí theo từng tín chỉ (VNĐ) |
| `valid_from` | `DATE` | Nullable | Ngày bắt đầu áp dụng |
| `valid_to` | `DATE` | Nullable | Ngày hết hiệu lực |
| `source_reference` | `VARCHAR(255)` | Nullable | Trích dẫn văn bản quy định biểu phí |
| `note` | `VARCHAR(255)` | Nullable | Ghi chú ngắn bổ sung về học phí |
| `credits_per_year` | `INT` | Nullable, Default: 30 | Số tín chỉ trung bình mỗi năm học |
| `estimated_annual_fee` | `BIGINT` | Nullable, Default: 19500000 | Mức học phí dự kiến trung bình mỗi năm (VNĐ) |
| `notes` | `TEXT` | Nullable | Ghi chú chi tiết về lộ trình và chính sách học phí |

---

**Bảng 3.16. Cấu trúc bảng `scholarships` (Quản lý chính sách học bổng)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh chương trình học bổng |
| `admission_year_id` | `INT` | Not Null, Foreign Key -> `admission_years(id)`, On Delete Restrict, Index | Năm tuyển sinh áp dụng học bổng |
| `title` | `VARCHAR(255)` | Not Null | Tên gói học bổng (ví dụ: Học bổng Khát vọng DATNDVH) |
| `scholarship_value` | `DECIMAL(15,2)` | Nullable | Giá trị quy đổi thành tiền (VNĐ) |
| `percentage` | `VARCHAR(50)` | Nullable | Mức phần trăm miễn giảm học phí (`100%`, `50%`, `30%`) |
| `total_slots` | `INT` | Default: 50 | Tổng số suất học bổng dự kiến |
| `conditions` | `TEXT` | Not Null | Điều kiện và tiêu chí xét trao học bổng |
| `valid_from` | `DATE` | Nullable | Ngày bắt đầu áp dụng |
| `valid_to` | `DATE` | Nullable | Ngày hết hiệu lực |
| `source_reference` | `VARCHAR(255)` | Nullable | Tham chiếu mục/trang trong Đề án tuyển sinh |
| `is_active` | `BOOLEAN` | Default: true | Trạng thái đang mở xét học bổng |

---

## PHẦN 3: NHÓM BẢNG NỘI DUNG & TÀI NGUYÊN TRUYỀN THÔNG (CONTENT & MEDIA)

**Bảng 3.17. Cấu trúc bảng `news_categories` (Quản lý chuyên mục tin tức)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh chuyên mục tin tức |
| `name` | `VARCHAR(150)` | Not Null | Tên chuyên mục hiển thị |
| `slug` | `VARCHAR(191)` | Not Null, Unique | Đường dẫn URL thân thiện SEO |

---

**Bảng 3.18. Cấu trúc bảng `news_articles` (Quản lý bài viết tin tức & thông báo tuyển sinh)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh bài viết |
| `category_id` | `INT` | Not Null, Foreign Key -> `news_categories(id)`, On Delete Restrict | Chuyên mục của bài viết |
| `title` | `VARCHAR(255)` | Not Null | Tiêu đề bài viết tin tức |
| `slug` | `VARCHAR(191)` | Not Null, Unique | Đường dẫn URL bài viết |
| `thumbnail_url` | `VARCHAR(500)` | Nullable | Đường dẫn ảnh đại diện |
| `summary` | `TEXT` | Nullable | Đoạn mô tả ngắn hiển thị ngoài danh sách |
| `content` | `LONGTEXT` | Not Null | Nội dung đầy đủ của bài viết |
| `author_id` | `INT` | Nullable, Foreign Key -> `users(id)`, On Delete Set Null | Tác giả biên tập bài viết |
| `status` | `ENUM` | Enum: draft, pending_approval, approved, published, archived; Default: published; Index | Trạng thái quy trình kiểm duyệt bài viết |
| `is_published` | `BOOLEAN` | Default: true, Index(is_published, published_at) | Cờ cho phép hiển thị công khai |
| `published_at` | `DATETIME` | Auto (Current Timestamp), Index | Thời điểm xuất bản bài viết |
| `deleted_at` | `DATETIME` | Nullable | Thời điểm xóa mềm |

---

**Bảng 3.19. Cấu trúc bảng `faqs` (Quản lý câu hỏi thường gặp & dữ liệu Fallback AI)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh câu hỏi thường gặp |
| `question` | `VARCHAR(500)` | Not Null | Nội dung câu hỏi thường gặp |
| `answer` | `TEXT` | Not Null | Nội dung câu trả lời chuẩn từ Nhà trường |
| `category` | `VARCHAR(100)` | Default: 'Chung' | Chủ đề phân loại câu hỏi |
| `display_order` | `INT` | Default: 0 | Thứ tự sắp xếp hiển thị |
| `is_active` | `BOOLEAN` | Default: true | Trạng thái kích hoạt hiển thị |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm tạo bản ghi |

---

**Bảng 3.20. Cấu trúc bảng `media_assets` (Quản lý tệp tin & tài sản đa phương tiện)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh tài nguyên tệp tin |
| `file_name` | `VARCHAR(255)` | Not Null | Tên tệp gốc khi tải lên |
| `file_path` | `VARCHAR(500)` | Not Null | Đường dẫn lưu trữ tệp trên máy chủ |
| `file_type` | `VARCHAR(100)` | Not Null | Định dạng MIME (`image/webp`, `image/jpeg`, `application/pdf`) |
| `file_size_bytes` | `BIGINT` | Not Null | Dung lượng tệp tin tính theo byte |
| `alt_text` | `VARCHAR(255)` | Nullable | Văn bản mô tả thay thế phục vụ SEO & tiếp cận |
| `uploaded_by` | `INT` | Nullable, Foreign Key -> `users(id)`, On Delete Set Null | Người dùng tải tệp lên |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm tải tệp lên hệ thống |

---

**Bảng 3.21. Cấu trúc bảng `published_documents` (Quản lý văn bản Đề án công khai)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh tài liệu công khai |
| `title` | `VARCHAR(255)` | Not Null | Tiêu đề văn bản/Đề án |
| `document_type` | `ENUM` | Enum: admission_plan, tuition_notice, scholarship_guide, admission_regulations, other; Default: admission_plan | Phân loại tài liệu tuyển sinh |
| `admission_year_id` | `INT` | Not Null, Foreign Key -> `admission_years(id)`, On Delete Restrict, Index | Năm tuyển sinh ban hành văn bản |
| `file_path` | `VARCHAR(500)` | Not Null | Đường dẫn tệp văn bản PDF/DOCX |
| `file_size_bytes` | `BIGINT` | Nullable | Dung lượng tệp tin |
| `status` | `ENUM` | Enum: draft, approved, published, archived, expired; Default: published; Index | Trạng thái phát hành văn bản |
| `valid_from` | `DATE` | Nullable | Ngày bắt đầu hiệu lực |
| `valid_to` | `DATE` | Nullable | Ngày hết hiệu lực |
| `source_reference` | `VARCHAR(255)` | Nullable | Số hiệu quyết định ban hành |
| `download_count` | `INT` | Default: 0 | Số lượt tải xuống của thí sinh |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm tạo bản ghi |
| `updated_at` | `DATETIME` | Auto (On Update Timestamp) | Thời điểm cập nhật gần nhất |

---

## PHẦN 4: NHÓM BẢNG CHATBOT AI, HỘI THOẠI & TRÍCH DẪN RAG (CHAT & CITATIONS)

**Bảng 3.22. Cấu trúc bảng `conversations` (Quản lý phiên hội thoại Chatbot AI)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `VARCHAR(64)` | Primary Key | Mã định danh phiên hội thoại (UUID) |
| `user_id` | `INT` | Nullable, Foreign Key -> `users(id)`, On Delete Set Null, Index | Thí sinh đã đăng nhập (`NULL` đối với khách vãng lai) |
| `session_cookie_id` | `VARCHAR(191)` | Nullable, Index | Mã cookie định danh trình duyệt cho khách chưa đăng nhập |
| `channel` | `ENUM` | Enum: website, widget; Default: website | Kênh khởi tạo hội thoại (`/chat` hoặc `LiveChatWidget`) |
| `title` | `VARCHAR(255)` | Default: 'Hội thoại tư vấn tuyển sinh' | Tiêu đề tóm tắt của phiên trò chuyện |
| `status` | `ENUM` | Enum: active, resolved, escalated_to_staff; Default: active | Trạng thái hiện tại của phiên tư vấn |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm khởi tạo cuộc trò chuyện |
| `updated_at` | `DATETIME` | Auto (On Update Timestamp) | Thời điểm phát sinh tin nhắn gần nhất |
| `chat_mode` | `ENUM` | Enum: bot, staff; Default: bot | Chế độ xử lý hội thoại (Trợ lý AI tự động hoặc Cán bộ trực tiếp) |
| `assigned_staff_id` | `INT` | Nullable | Mã định danh cán bộ tuyển sinh tiếp nhận phiên chat |
| `assigned_staff_name` | `VARCHAR(128)` | Nullable | Tên hiển thị của cán bộ tuyển sinh đang trực tiếp hỗ trợ |

---

**Bảng 3.23. Cấu trúc bảng `chat_messages` (Quản lý tin nhắn trò chuyện)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `VARCHAR(64)` | Primary Key | Mã định danh duy nhất của tin nhắn |
| `conversation_id` | `VARCHAR(64)` | Not Null, Foreign Key -> `conversations(id)`, On Delete Cascade, Index | Phiên hội thoại chứa tin nhắn |
| `sender` | `ENUM` | Not Null; Enum: candidate, bot, staff | Vai trò đối tượng gửi tin nhắn |
| `sender_name` | `VARCHAR(100)` | Nullable | Tên hiển thị của người gửi hoặc Trợ lý AI |
| `content` | `TEXT` | Not Null | Nội dung câu hỏi hoặc phản hồi Markdown |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm gửi tin nhắn |

---

**Bảng 3.24. Cấu trúc bảng `message_sources` (Quản lý nguồn trích dẫn bằng chứng RAG)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh bản ghi trích dẫn nguồn |
| `message_id` | `VARCHAR(64)` | Not Null, Foreign Key -> `chat_messages(id)`, On Delete Cascade | Tin nhắn phản hồi của AI sử dụng trích dẫn này |
| `document_name` | `VARCHAR(255)` | Not Null | Tên tài liệu gốc (ví dụ: Đề án Tuyển sinh 2026) |
| `section_title` | `VARCHAR(255)` | Nullable | Tên đề mục/chương tham chiếu |
| `page_number` | `INT` | Nullable | Số trang trích dẫn chính xác trong văn bản gốc |
| `source_url` | `VARCHAR(500)` | Nullable | Đường dẫn mở/tải tài liệu đối chiếu |
| `citation_text` | `TEXT` | Not Null | Đoạn văn bản bằng chứng được trích xuất |
| `confidence_score` | `FLOAT` | Default: 1.0 | Điểm tin cậy/độ tương đồng truy xuất RAG |

---

**Bảng 3.25. Cấu trúc bảng `chat_feedback` (Quản lý đánh giá phản hồi Chatbot AI)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh lượt đánh giá |
| `message_id` | `VARCHAR(64)` | Not Null, Foreign Key -> `chat_messages(id)`, On Delete Cascade | Tin nhắn phản hồi của AI được đánh giá |
| `rating` | `INT` | Not Null | Điểm đánh giá từ 1 đến 5 sao |
| `reason` | `VARCHAR(255)` | Nullable | Nội dung góp ý hoặc lý do phản hồi |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm gửi đánh giá |

---

## PHẦN 5: NHÓM BẢNG KHO TRI THỨC ĐỀ ÁN & INGESTION (KNOWLEDGE BASE & RAG)

**Bảng 3.26. Cấu trúc bảng `knowledge_documents` (Quản lý tài liệu tri thức RAG)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh tài liệu tri thức |
| `title` | `VARCHAR(255)` | Not Null | Tên tài liệu nạp vào kho tri thức AI |
| `file_path` | `VARCHAR(500)` | Nullable | Đường dẫn tệp văn bản trên máy chủ |
| `file_hash` | `VARCHAR(64)` | Nullable | Mã băm tệp giúp phát hiện tải trùng lặp |
| `admission_year_id` | `INT` | Nullable, Foreign Key -> `admission_years(id)`, On Delete Set Null, Index | Năm tuyển sinh của tài liệu |
| `status` | `ENUM` | Enum: uploaded, processing, indexed, error, archived; Default: uploaded | Trạng thái phân mảnh và lập chỉ mục RAG |
| `total_chunks` | `INT` | Default: 0 | Tổng số phân mảnh văn bản đã trích xuất |
| `uploaded_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm tải tài liệu lên hệ thống |

---

**Bảng 3.27. Cấu trúc bảng `document_versions` (Quản lý phiên bản tài liệu RAG)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh phiên bản tài liệu |
| `document_id` | `INT` | Not Null, Foreign Key -> `knowledge_documents(id)`, On Delete Cascade | Tài liệu tri thức gốc |
| `version_number` | `VARCHAR(50)` | Not Null, Default: 'v1.0' | Mã phiên bản (ví dụ: `v1.0`, `v1.1`) |
| `file_path` | `VARCHAR(500)` | Not Null | Đường dẫn tệp ứng với phiên bản |
| `file_hash` | `VARCHAR(64)` | Nullable | Mã băm kiểm tra toàn vẹn nội dung |
| `change_summary` | `TEXT` | Nullable | Tóm tắt thay đổi so với phiên bản cũ |
| `created_by` | `INT` | Nullable, Foreign Key -> `users(id)`, On Delete Set Null | Quản trị viên cập nhật phiên bản |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm phát hành phiên bản |

---

**Bảng 3.28. Cấu trúc bảng `document_chunks_metadata` (Quản lý siêu dữ liệu phân mảnh RAG)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh phân mảnh văn bản (chunk) |
| `document_id` | `INT` | Not Null, Foreign Key -> `knowledge_documents(id)`, On Delete Cascade, Index | Tài liệu nguồn chứa đoạn văn bản |
| `vector_point_id` | `VARCHAR(100)` | Nullable, Index | Mã điểm vector tương ứng trong Qdrant/ChromaDB |
| `chunk_index` | `INT` | Not Null | Số thứ tự đoạn văn bản trong tài liệu |
| `chunk_text` | `TEXT` | Not Null | Nội dung văn bản thuần dùng truy xuất ngữ cảnh |
| `section_title` | `VARCHAR(255)` | Nullable | Tên chương/mục chứa đoạn văn bản |
| `page_number` | `INT` | Nullable | Số trang gốc phục vụ trích dẫn `message_sources` |

---

**Bảng 3.29. Cấu trúc bảng `ingestion_jobs` (Quản lý tiến trình xử lý & lập chỉ mục RAG)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh tiến trình lập chỉ mục |
| `document_id` | `INT` | Not Null, Foreign Key -> `knowledge_documents(id)`, On Delete Cascade | Tài liệu đang được xử lý |
| `job_type` | `ENUM` | Enum: pdf_parse, chunking, embedding, vector_indexing, full_reindex; Default: full_reindex | Loại tác vụ nạp dữ liệu RAG |
| `status` | `ENUM` | Enum: pending, processing, completed, failed; Default: pending; Index | Trạng thái thực thi tiến trình |
| `total_chunks` | `INT` | Default: 0 | Tổng số phân mảnh cần xử lý |
| `processed_chunks` | `INT` | Default: 0 | Số phân mảnh đã xử lý thành công |
| `error_message` | `TEXT` | Nullable | Thông báo lỗi chi tiết nếu tiến trình thất bại |
| `started_at` | `DATETIME` | Nullable | Thời điểm bắt đầu thực thi |
| `completed_at` | `DATETIME` | Nullable | Thời điểm hoàn tất tiến trình |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm tạo hàng đợi tác vụ |

---

## PHẦN 6: NHÓM BẢNG ĐĂNG KÝ TƯ VẤN XÉT TUYỂN & CỐ VẤN (CONSULTATIONS)

**Bảng 3.30. Cấu trúc bảng `consultation_requests` (Quản lý hồ sơ đăng ký tư vấn xét tuyển)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh duy nhất của hồ sơ đăng ký |
| `candidate_user_id` | `INT` | Nullable, Foreign Key -> `users(id)`, On Delete Set Null | Tài khoản thí sinh (`NULL` nếu khách vãng lai nộp) |
| `candidate_name` | `VARCHAR(150)` | Not Null | Họ và tên thí sinh đăng ký |
| `candidate_phone` | `VARCHAR(20)` | Not Null, Index | Số điện thoại liên hệ chính |
| `candidate_email` | `VARCHAR(191)` | Nullable | Địa chỉ email nhận thông báo |
| `high_school` | `VARCHAR(255)` | Nullable | Tên trường THPT của thí sinh |
| `province` | `VARCHAR(100)` | Nullable | Tỉnh/Thành phố cư trú |
| `interested_program_id` | `INT` | Nullable, Foreign Key -> `programs(id)`, On Delete Set Null | Ngành đào tạo thí sinh đăng ký quan tâm |
| `interested_method_id` | `INT` | Nullable, Foreign Key -> `admission_methods(id)`, On Delete Set Null | Phương thức xét tuyển quan tâm |
| `status` | `ENUM` | Enum: pending, in_progress, contacted, enrolled, cancelled; Default: pending; Index | Trạng thái vòng đời xử lý hồ sơ |
| `notes` | `TEXT` | Nullable | Ghi chú nguyện vọng ban đầu của thí sinh |
| `deleted_at` | `DATETIME` | Nullable, Index | Thời điểm xóa mềm |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm nộp hồ sơ |
| `updated_at` | `DATETIME` | Auto (On Update Timestamp) | Thời điểm cập nhật trạng thái gần nhất |

---

**Bảng 3.31. Cấu trúc bảng `consultation_assignments` (Phân công cán bộ chăm sóc hồ sơ)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh lượt phân công |
| `consultation_request_id` | `INT` | Not Null, Foreign Key -> `consultation_requests(id)`, On Delete Cascade | Hồ sơ tuyển sinh được phân công |
| `staff_id` | `INT` | Not Null, Foreign Key -> `users(id)`, On Delete Restrict | Cán bộ tuyển sinh phụ trách hồ sơ |
| `status` | `ENUM` | Enum: assigned, accepted, completed; Default: assigned | Trạng thái tiếp nhận phân công |
| `assigned_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm giao hồ sơ cho cán bộ |

---

**Bảng 3.32. Cấu trúc bảng `consultation_notes` (Nhật ký cuộc gọi & trao đổi tư vấn)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh biên bản cuộc gọi |
| `consultation_request_id` | `INT` | Not Null, Foreign Key -> `consultation_requests(id)`, On Delete Cascade | Hồ sơ thí sinh được chăm sóc |
| `staff_id` | `INT` | Not Null, Foreign Key -> `users(id)`, On Delete Restrict | Cán bộ tuyển sinh thực hiện cuộc gọi |
| `content` | `TEXT` | Not Null | Nội dung chi tiết buổi trao đổi tư vấn |
| `call_result` | `VARCHAR(100)` | Default: 'Đã tư vấn' | Kết quả liên hệ (Đã tư vấn, Chưa nghe máy, Hẹn gọi lại...) |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm ghi nhận nhật ký |

---

**Bảng 3.33. Cấu trúc bảng `notifications` (Quản lý thông báo người dùng trong ứng dụng)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh thông báo |
| `user_id` | `INT` | Not Null, Foreign Key -> `users(id)`, On Delete Cascade, Index(user_id, is_read) | Người dùng nhận thông báo |
| `title` | `VARCHAR(255)` | Not Null | Tiêu đề ngắn gọn của thông báo |
| `content` | `TEXT` | Not Null | Nội dung chi tiết thông báo |
| `type` | `ENUM` | Enum: consultation, system, admission, account; Default: consultation | Phân loại nhóm thông báo |
| `link_url` | `VARCHAR(500)` | Nullable | Đường dẫn điều hướng khi nhấn vào thông báo |
| `is_read` | `BOOLEAN` | Default: false, Index | Trạng thái đã đọc hay chưa đọc |
| `read_at` | `DATETIME` | Nullable | Thời điểm người dùng đánh dấu đã đọc |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm phát sinh thông báo |

---

## PHẦN 7: NHÓM BẢNG QUẢN TRỊ, KIỂM TOÁN & BÁO CÁO (ADMIN & ANALYTICS)

**Bảng 3.34. Cấu trúc bảng `audit_logs` (Nhật ký kiểm toán thao tác hệ thống)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh bản ghi nhật ký kiểm toán |
| `user_id` | `INT` | Nullable, Foreign Key -> `users(id)`, On Delete Set Null | Tài khoản thực hiện thao tác |
| `action` | `VARCHAR(100)` | Not Null, Index | Loại hành động (`CREATE`, `UPDATE`, `DELETE`, `REINDEX`, `LOGIN`...) |
| `entity` | `VARCHAR(100)` | Not Null, Index(entity, entity_id) | Đối tượng tác động (`program`, `faculty`, `knowledge_document`, `user`...) |
| `entity_id` | `VARCHAR(100)` | Nullable, Index | Mã định danh của đối tượng chịu tác động |
| `details` | `TEXT` | Nullable | Chi tiết nội dung thay đổi |
| `ip_address` | `VARCHAR(50)` | Nullable | Địa chỉ IP thực hiện hành động |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm ghi nhận sự kiện |

---

**Bảng 3.35. Cấu trúc bảng `system_settings` (Cấu hình tham số hệ thống động)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh tham số cấu hình |
| `setting_key` | `VARCHAR(100)` | Not Null, Unique | Tên khóa cấu hình duy nhất |
| `setting_value` | `TEXT` | Not Null | Giá trị cấu hình hiện hành |
| `description` | `VARCHAR(255)` | Nullable | Giải thích chức năng của tham số |
| `updated_by` | `INT` | Nullable, Foreign Key -> `users(id)`, On Delete Set Null | Quản trị viên chỉnh sửa gần nhất |
| `updated_at` | `DATETIME` | Auto (On Update Timestamp) | Thời điểm cập nhật cấu hình |

---

**Bảng 3.36. Cấu trúc bảng `statistical_snapshots` (Ảnh chụp số liệu thống kê định kỳ)**

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `INT` | Primary Key, Auto Increment | Định danh bản ghi thống kê ngày |
| `snapshot_date` | `DATE` | Not Null, Unique | Ngày chốt số liệu thống kê |
| `total_consultations` | `INT` | Default: 0 | Tổng số hồ sơ tư vấn tuyển sinh |
| `total_conversations` | `INT` | Default: 0 | Tổng số phiên hội thoại Chatbot AI |
| `total_messages` | `INT` | Default: 0 | Tổng số tin nhắn hỏi đáp |
| `total_users` | `INT` | Default: 0 | Tổng số tài khoản người dùng |
| `average_rating` | `DECIMAL(3,2)` | Default: 5.0 | Điểm đánh giá hài lòng trung bình của Chatbot AI |
| `metrics_json` | `JSON` | Nullable | Dữ liệu JSON chi tiết phân bố theo ngành và tỷ lệ phản hồi |
| `created_at` | `DATETIME` | Auto (Current Timestamp) | Thời điểm tạo bản chụp thống kê |
