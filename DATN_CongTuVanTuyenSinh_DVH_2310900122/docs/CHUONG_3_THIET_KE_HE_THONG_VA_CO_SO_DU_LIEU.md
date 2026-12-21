# CHƯƠNG 3. THIẾT KẾ HỆ THỐNG VÀ CƠ SỞ DỮ LIỆU

> **Đề tài**: Xây dựng Cổng thông tin và Trợ lý Chatbot AI tư vấn tuyển sinh đại học trực tuyến (UniAd AI)  
> **Cơ sở đào tạo**: Trường Đại học DATNDVH (Mã trường: `DATNDVH`)  
> **Sinh viên thực hiện**: **Đinh Văn Hiếu** — **MSV**: `2310900122` — **Lớp**: `K23CNT2`  

---

## 3.1 THIẾT KẾ KIẾN TRÚC HỆ THỐNG

Hệ thống **UniAd AI** được xây dựng dựa trên sự kết hợp giữa **kiến trúc Client – Server tách biệt** và **mô hình kiến trúc phân tầng ba lớp (Layered Architecture / MVC mở rộng)** trên nền tảng công nghệ **React 19, Node.js/Express, MySQL 8.0** tích hợp ngôn ngữ **TypeScript**, kết hợp dịch vụ trí tuệ nhân tạo **FastAPI (Python)** ứng dụng kỹ thuật **RAG (Retrieval-Augmented Generation)**.

Mô hình kiến trúc này chia toàn bộ ứng dụng thành ba tầng độc lập nhưng giao tiếp chặt chẽ qua giao thức HTTP/HTTPS với định dạng dữ liệu JSON:
- **Tầng Giao diện (Presentation Layer – Frontend)**: Được phát triển dưới dạng ứng dụng đơn trang (*Single Page Application – SPA*) bằng thư viện **React 19, TypeScript, Vite và Tailwind CSS**. Tầng này đảm nhiệm việc hiển thị Cổng thông tin tuyển sinh công khai và Widget Chatbot AI nổi cho thí sinh, phụ huynh vãng lai; Cổng thí sinh (`/portal`) cho người dùng đã đăng ký; và bảng điều khiển Dashboard nội bộ (`/dashboard/admissions`) cho cán bộ tuyển sinh, quản trị viên.
- **Tầng Xử lý Nghiệp vụ (Business Logic Layer – Backend & AI RAG)**: Được xây dựng bằng **Node.js, Express.js (TypeScript)** kết hợp dịch vụ **AI Service (Python/FastAPI)**. Tầng này tiếp nhận các yêu cầu từ phía Client thông qua hệ thống RESTful API (`/api/v1/`), kiểm tra xác thực mật khẩu **Argon2id**, phiên làm việc **JWT Token**, phân quyền truy cập (**RBAC**), xử lý toàn bộ quy tắc nghiệp vụ tuyển sinh và điều phối động cơ **RAG** kết nối **Google Gemini** để giải đáp thí sinh kèm trích dẫn số trang Đề án tuyển sinh năm 2026.
- **Tầng Dữ liệu (Data Access Layer – Database & Storage)**: Sử dụng thư viện **`mysql2/promise`** với cơ chế **Connection Pool** và truy vấn tham số hóa (*Prepared Statements*) để truy xuất dữ liệu trực tiếp trên hệ quản trị cơ sở dữ liệu quan hệ **MySQL Server 8.0** (CSDL `uniad_datndvh` gồm 23 bảng chuẩn hóa 3NF), đồng thời quản lý kho lưu trữ tệp tin tĩnh (`uploads`) chứa Đề án tuyển sinh và ảnh minh chứng học bạ.

### 3.1.1 Thiết kế tổng quan các gói

Sơ đồ gói UML (UML Package Diagram) dưới đây minh họa cấu trúc phân tầng tổng quát và mối quan hệ phụ thuộc giữa các gói thành phần trong hệ thống **UniAd AI**. Biểu đồ được tổ chức theo cấu trúc bậc thang 3 tầng rõ ràng từ trên xuống dưới, tuân thủ nghiêm ngặt các nguyên tắc thiết kế phần mềm:
- **Không có phụ thuộc vòng (No Circular Dependency)**: Không tồn tại hai gói phụ thuộc lẫn nhau.
- **Phụ thuộc một chiều từ trên xuống (Top-Down Dependency)**: Gói ở tầng dưới tuyệt đối không phụ thuộc ngược lên gói ở tầng trên.
- **Không bỏ qua tầng (No Layer Skipping)**: Tầng Trình diễn (`Presentation Layer`) chỉ giao tiếp với Tầng Nghiệp vụ (`Business Logic Layer`) qua `«HTTP/REST API»`, không truy cập trực tiếp vào Tầng Dữ liệu (`Data Access Layer`).

```plantuml
@startuml
skinparam linetype ortho
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontSize 12
skinparam componentStyle uml2

skinparam frame {
    BackgroundColor #FFFFFF
    BorderColor #222222
    FontColor #000000
    FontStyle bold
}

skinparam component {
    BackgroundColor #F5F5F5
    BorderColor #666666
    FontColor #111111
}

skinparam arrow {
    Color #333333
}

frame "Presentation Layer (Frontend - ReactTS)" {
    [pages] as FE_pages
    [layout] as FE_layout
    [components] as FE_components
    [context] as FE_context
    [services] as FE_services

    FE_pages ..> FE_layout : <<use>>
    FE_pages ..> FE_components : <<use>>
    FE_pages ..> FE_services : <<use>>
    FE_components ..> FE_context : <<use>>
}

frame "Business Logic Layer (Backend - ExpressTS & AI RAG)" {
    [routes] as BE_routes
    [middleware] as BE_middleware
    [auth] as BE_auth
    [controllers] as BE_controllers
    [services\n(RAG / SMS)] as BE_services
    [ai_service\n(FastAPI RAG)] as AI_rag
    [utils] as BE_utils

    BE_routes ..> BE_middleware : <<use>>
    BE_routes ..> BE_controllers : <<use>>
    BE_middleware ..> BE_auth : <<use>>
    BE_controllers ..> BE_services : <<use>>
    BE_controllers ..> BE_utils : <<use>>
    BE_services ..> AI_rag : <<HTTP/REST API>>
}

frame "Data Access Layer (Persistence - MySQL 8.0 / mysql2)" {
    [mysql\n(Connection Pool)] as DA_mysql
    [uploads\n(File Storage)] as DA_uploads
    [config\n(env / mail)] as DA_config

    DA_mysql ..> DA_config : <<use>>
}

' Phụ thuộc giữa các tầng (nghiêm ngặt từ trên xuống dưới, không bỏ qua tầng)
FE_services ..> BE_routes : <<HTTP/REST API>>
BE_auth ..> DA_mysql : <<access>>
BE_controllers ..> DA_mysql : <<access>>
BE_controllers ..> DA_uploads : <<access>>
BE_services ..> DA_mysql : <<access>>

@enduml
```

***Hình 3.1. Thiết kế tổng quát gói của hệ thống UniAd AI***

#### Giải thích nhiệm vụ của các gói chính trong hệ thống:
- **Gói Presentation Layer (Frontend – ReactTS)**: Chứa toàn bộ mã nguồn hiển thị phía trình duyệt người dùng (`pages`, `layout`, `components`, `context`, `services`), bao gồm các trang cổng tuyển sinh, cổng thí sinh, bảng điều khiển quản trị, widget Chatbot AI nổi và mô-đun kết nối mạng qua HTTP/REST API.
- **Gói Business Logic Layer (Backend – ExpressTS & AI RAG)**: Đóng vai trò là bộ não xử lý trung tâm trên máy chủ (`routes`, `middleware`, `auth`, `controllers`, `services`, `ai_service`, `utils`), chịu trách nhiệm định tuyến API `/api/v1/`, kiểm soát bảo mật và phân quyền RBAC (Argon2id/JWT), thực thi nghiệp vụ tuyển sinh và điều phối động cơ AI RAG (FastAPI + Google Gemini) để giải đáp kèm trích dẫn số trang.
- **Gói Data Access Layer (Persistence – MySQL 8.0 / mysql2)**: Chịu trách nhiệm nạp cấu hình môi trường (`config`), quản lý bể kết nối cơ sở dữ liệu (`mysql` – Connection Pool `mysql2/promise`) để thực thi các thao tác thêm, sửa, xóa, truy vấn an toàn với 23 bảng dữ liệu chuẩn 3NF trong MySQL 8.0 (`uniad_datndvh`), đồng thời quản lý kho lưu trữ tệp tĩnh (`uploads`).

#### Kiểm chứng tuân thủ các quy tắc thiết kế gói:

| Nguyên tắc thiết kế kiến trúc gói | Trạng thái tuân thủ trong hệ thống UniAd AI |
|---|---|
| **Phân tầng rõ ràng** | Hệ thống được chia tách rành mạch thành 3 tầng bậc thang: *Presentation* ➔ *Business Logic* ➔ *Data Access*. |
| **Không phụ thuộc lẫn nhau (No cycles)** | Toàn bộ đồ thị phụ thuộc là đồ thị có hướng không chu trình (DAG); không có cặp gói nào gọi chéo nhau. |
| **Tầng dưới không phụ thuộc tầng trên** | `Data Access Layer` không gọi lên `Business Logic Layer`; `Business Logic Layer` không phụ thuộc vào `Presentation Layer`. |
| **Không bỏ qua tầng (No layer skipping)** | `Presentation Layer` chỉ giao tiếp với `Business Logic Layer` qua `services ──«HTTP/REST API»──> routes`, tuyệt đối không kết nối trực tiếp vào `mysql` hay `uploads`. |

---

### 3.1.2 Thiết kế chi tiết các gói

Sơ đồ dưới đây mô tả chi tiết cấu trúc các gói con cùng những mô-đun/tệp mã nguồn tiêu biểu trong dự án **UniAd AI (`frontend.src`, `backend.src`, `ai_service.app`)** và các luồng tương tác giữa chúng:

```plantuml
@startuml
skinparam packageStyle folder
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontSize 11
skinparam componentStyle uml2

skinparam package {
    BackgroundColor #FFFFFF
    BorderColor #333333
    FontColor #000000
    FontStyle bold
}

skinparam component {
    BackgroundColor #F5F5F5
    BorderColor #777777
    FontColor #111111
}

skinparam arrow {
    Color #333333
}

package "frontend.src" {
    package "pages" as FE_pages {
        [HomePage]
        [ProgramsPage]
        [ChatbotPage]
        [ConsultationRegisterPage]
        [UserPortalPage]
        [AdmissionsManagementPage]
    }
    package "components" as FE_components {
        [DashboardLayout]
        [LiveChatWidget]
    }
    package "services" as FE_services {
        [api.ts (Axios)]
    }

    FE_pages ..> FE_components : <<import>>
    FE_pages ..> FE_services : <<access>>
}

package "backend.src" {
    package "routes" as BE_routes {
        [authMysqlRoutes]
        [admissionsApiRoutes]
        [oauthRoutes]
        [healthRoutes]
    }
    package "middleware" as BE_middleware {
        [auth/middleware]
        [rateLimiter]
        [csrfProtection]
        [uploadMiddleware]
    }
    package "controllers" as BE_controllers {
        [admissionController]
        [chatController]
        [consultationController]
        [contentController]
        [adminController]
    }
    package "services" as BE_services {
        [ragAdmissionsService]
        [smsService]
    }
    package "utils" as BE_utils {
        [auth/utils (Argon2id & JWT)]
        [securityUtils]
    }
    package "config" as BE_config {
        [mysql.ts (Pool mysql2)]
        [env.ts & mail.ts]
    }

    BE_routes ..> BE_middleware : <<verifyToken / rateLimit>>
    BE_routes ..> BE_controllers : <<forward>>
    BE_controllers ..> BE_services : <<use>>
    BE_controllers ..> BE_utils : <<use>>
    BE_controllers ..> BE_config : <<CRUD / query>>
    BE_services ..> BE_config : <<query chunks>>
}

package "ai_service.app" {
    package "rag_core" as AI_core {
        [main.py (FastAPI)]
        [rag_engine.py]
        [guardrails.py]
        [ingestion.py & knowledge.py]
    }
}

FE_services ..> BE_routes : <<HTTP REST API / JSON>>
BE_services ..> AI_core : <<HTTP REST API / RAG>>

@enduml
```

***Hình 3.2. Thiết kế chi tiết các gói trong dự án UniAd AI***

#### Chi tiết nhiệm vụ từng gói thành phần trong mã nguồn:
- **`config`**: Lưu trữ cấu hình bể kết nối tới **MySQL Server 8.0** (`mysql.ts` sử dụng `mysql2/promise` với Connection Pool tới CSDL `uniad_datndvh`), nạp các biến môi trường bảo mật từ tệp `.env` (`env.ts`) và thiết lập giao thức gửi email SMTP (`mail.ts`).
- **`routes`**: Định nghĩa các điểm cuối RESTful API dưới tiền tố `/api/v1/` (`admissionsApiRoutes`, `authMysqlRoutes`, `oauthRoutes`, `healthRoutes`), phân tách rõ luồng API công khai (`GET /api/v1/programs`, `POST /api/v1/consultations`, `POST /api/v1/chat/send` được bảo vệ bởi middleware chống spam `chatAiLimiter`) và các luồng API nội bộ yêu cầu xác thực JWT (`GET /api/v1/consultations/mine`, `GET /api/v1/staff/consultations`, `GET /api/v1/admin/stats`).
- **`middleware`**: Chứa các hàm trung gian xác thực chuỗi JWT Token (`authenticateToken`, `requireAuthenticated`), kiểm tra quyền hạn theo vai trò RBAC (`requireStaff`, `requireAdmin` cho các vai trò `Candidate`, `Staff`, `Admin`), giới hạn tần suất request (`createRateLimiter` / `chatAiLimiter`), bảo vệ `csrfProtection` và kiểm soát định dạng/dung lượng tệp tải lên (`uploadMiddleware`).
- **`controllers`**: Tiếp nhận yêu cầu từ Router (`admissionController`, `chatController`, `consultationController`, `contentController`, `adminController`), kiểm tra tính hợp lệ của dữ liệu đầu vào, thực thi truy vấn tham số hóa (*Prepared Statements*) với MySQL hoặc gọi tầng `services` và đóng gói kết quả trả về dưới dạng mã trạng thái HTTP kèm dữ liệu JSON.
- **`services` (Backend) và `ai_service.app`**: Gói `backend/src/services` (`ragAdmissionsService`, `smsService`) điều phối luồng truy xuất tri thức và cơ chế dự phòng FAQ nội bộ; gói `ai_service.app` (`main.py`, `rag_engine.py`, `guardrails.py`, `ingestion.py`, `knowledge.py`) lọc chống *Prompt Injection*, truy xuất phân mảnh văn bản Đề án tuyển sinh 2026 và gọi **Google Gemini** sinh câu trả lời kèm trích dẫn số trang (`message_sources`).
- **`utils`**: Chứa các hàm tiện ích dùng chung như mã hóa và đối soát mật khẩu bằng thuật toán **Argon2id**, khởi tạo/xác minh cặp khóa **JWT Access & Refresh Token** (`auth/utils`) và làm sạch dữ liệu chống XSS (`securityUtils`).
- **`pages` và `components`**: Phân tách rõ các màn hình chính (`HomePage`, `ProgramsPage`, `ChatbotPage`, `ConsultationRegisterPage`, `UserPortalPage`, `AdmissionsManagementPage`) và các thành phần giao diện tái sử dụng (`DashboardLayout`, `LiveChatWidget`, bộ lọc ngành học, modal cập nhật trạng thái và ghi chú tư vấn).
- **`services` (Frontend)**: Tập trung các hàm gọi API bất đồng bộ trong `api.ts` sử dụng thư viện **Axios**, tự động đính kèm mã JWT Access Token vào Header `Authorization` và xử lý làm mới phiên đăng nhập trong mọi yêu cầu gửi lên máy chủ.

---

## 3.2 THIẾT KẾ GIAO DIỆN

### 3.2.1. Đặc tả thông số màn hình mục tiêu
Ứng dụng **UniAd AI** được thiết kế theo tiêu chuẩn **Responsive Web Design** dựa trên hệ thống lưới của **Tailwind CSS v4**, hỗ trợ hiển thị tối ưu trên hai nhóm thiết bị chính:
- **Màn hình máy tính để bàn và Laptop — Môi trường chính cho Dashboard Tuyển sinh nội bộ và Quản trị viên**:
  - Độ phân giải tiêu chuẩn: **Full HD (1920 x 1080 pixels)** và **HD+ (1366 x 768 pixels)**.
  - Kích thước màn hình hỗ trợ: Từ **13.3 inch đến 27 inch** (tỷ lệ khung hình 16:9).
  - Chế độ màu sắc: Hỗ trợ hệ màu **24-bit True Color** (16,7 triệu màu) trên chuẩn không gian màu **sRGB**.
- **Màn hình thiết bị di động và Máy tính bảng (Mobile/Tablet) — Môi trường phổ biến cho thí sinh và phụ huynh truy cập Cổng tuyển sinh & Chatbot AI**:
  - Độ phân giải tiêu chuẩn: **375 x 812 pixels** (Mobile, hỗ trợ tối thiểu từ `320px`) và **768 x 1024 pixels** (Tablet).

### 3.2.2. Chuẩn hóa quy tắc thiết kế giao diện
Để đảm bảo tính nhất quán, trực quan và trải nghiệm người dùng chuyên nghiệp cho toàn bộ hệ thống **UniAd AI — Trường Đại học DATNDVH**, giao diện được chuẩn hóa theo các quy tắc sau:
- **Hệ thống màu sắc (Color Palette)**:
  - *Màu chủ đạo*: Xanh Navy đậm học thuật (`#102f4d` / `#24445f`) kết hợp điểm nhấn vàng đồng (`#bd9457`) thể hiện sự trang trọng, tin cậy cho thanh điều hướng, nút hành động chính (CTA) và khu vực Hero trên Cổng tuyển sinh.
  - *Màu nền*: Trắng ngà / giấy ấm (`#f8f8f5` / `#efefe9`) kết hợp thẻ nội dung nền trắng (`#FFFFFF`) giúp giảm mỏi mắt khi thí sinh tra cứu thông tin dài và khi cán bộ tuyển sinh xử lý hồ sơ liên tục.
  - *Màu trạng thái*: Vàng hổ phách (`pending` – Chờ xử lý), xanh dương (`in_progress` / `contacted` – Đang tư vấn / Đã liên hệ), xanh lá (`enrolled` – Đã chốt nhập học / Thành công), đỏ (`cancelled` – Đã hủy / Cảnh báo lỗi xác thực hoặc chặn `chatAiLimiter`), tím/xanh ngọc (Nhãn trích dẫn nguồn RAG và ghi chú chăm sóc `consultation_notes`).
- **Kiểu chữ (Typography)**: Sử dụng bộ font không chân hiện đại **`Inter`** (`--font-sans`) hỗ trợ đầy đủ dấu tiếng Việt cho nội dung giao diện, kết hợp font có chân học thuật (`--font-editorial`) cho tiêu đề nổi bật; phân cấp rõ ràng giữa tiêu đề trang, tiêu đề thẻ, nội dung bảng và nhãn phụ (`text-xs`), đạt chuẩn tương phản màu sắc **WCAG 2.1 AA**.
- **Bố cục và Phản hồi tương tác**:
  - Tách biệt rõ **giao diện công khai** (Cổng tuyển sinh, Tra cứu ngành học, Chatbot AI toàn màn hình `/chat` và Widget nổi `LiveChatWidget`), **Cổng thí sinh** (`/portal`) và **giao diện nội bộ** (`DashboardLayout` cho Cán bộ tuyển sinh và Admin).
  - Mọi thao tác gọi API và suy luận AI đều có trạng thái chờ (*Đang gửi...*, *Đang truy xuất Đề án...*, hiệu ứng skeleton loading), thông báo phản hồi rõ ràng (khung xanh khi nộp hồ sơ/cập nhật thành công, khung đỏ khi sai định dạng dữ liệu Zod hoặc vượt giới hạn tần suất `chatAiLimiter`), đồng thời sử dụng **Modal xử lý hồ sơ** để xem chi tiết học bạ và nhập ghi chú tư vấn (`consultation_notes`) mà không làm mất ngữ cảnh bảng danh sách.

---

### 3.2.3. Minh họa thiết kế giao diện (Wireframe) các chức năng quan trọng

Các hình minh họa dưới đây là **bản thiết kế giao diện mức khung sườn (Low-Fidelity Wireframe)** thể hiện bố cục phân vùng, luồng điều hướng và thành phần điều khiển trước khi hoàn thiện giao diện sản phẩm cuối cùng.

#### 1. Thiết kế giao diện Trang chủ Cổng tuyển sinh (Desktop)
Bố cục Desktop được phân tầng rõ ràng gồm: Thanh điều hướng dính cố định (Header kèm Logo, menu các phân hệ và 2 nút CTA *Đăng nhập / Portal* – *Đăng ký xét tuyển*), khu vực Hero giới thiệu Tuyển sinh 2026, lưới 3 cột Danh mục ngành đào tạo kèm thanh tìm kiếm nhanh, khối 4 Phương thức xét tuyển, Footer thông tin liên hệ và Widget Chatbot AI nổi ở góc phải dưới màn hình.

![Hình 3.3. Thiết kế giao diện trang chủ UniAd AI](images/hinh-3-3-wireframe-trang-chu.png)

***Hình 3.3. Thiết kế giao diện trang chủ hệ thống UniAd AI (Desktop Wireframe)***

---

#### 2. Thiết kế giao diện Mobile (Trang chủ & Chatbot AI RAG)
Trên màn hình di động (`375 x 812 pixels`), giao diện chuyển sang bố cục một cột tối ưu thao tác một tay: thanh Header thu gọn với nút menu Hamburger và biểu tượng tìm kiếm, bộ lọc dạng thẻ cuộn ngang (*Filter Chips*), danh sách ngành dạng lưới 2 cột và thanh tác vụ ghim cố định ở cạnh dưới (*Đăng ký xét tuyển* / *Hỏi Chatbot AI*). Màn hình Chatbot Mobile hiển thị rõ bong bóng hội thoại, hộp trích dẫn số trang Đề án 2026 và nút đánh giá phản hồi.

![Hình 3.4. Thiết kế giao diện Mobile UniAd AI](images/hinh-3-4-wireframe-mobile.png)

***Hình 3.4. Thiết kế giao diện Mobile hệ thống UniAd AI (Trang chủ & Chatbot AI)***

---

#### 3. Thiết kế giao diện Trợ lý Chatbot AI RAG (`/chat`)
Giao diện toàn màn hình `/chat` chia hai vùng chức năng: cột trái quản lý lịch sử các phiên hội thoại và nút tạo cuộc trò chuyện mới; khung chính hiển thị hội thoại ngôn ngữ tự nhiên kèm **Hộp trích dẫn bằng chứng RAG (tên Đề án, đề mục, số trang)**, hàng nút đánh giá chất lượng (*Like/Dislike, chấm 1–5 sao, Sao chép*), thanh gợi ý câu hỏi nhanh (*Quick Replies*) và ô nhập liệu có giới hạn tần suất `chatAiLimiter`.

![Hình 3.5. Thiết kế giao diện Trợ lý Chatbot AI RAG](images/hinh-3-5-wireframe-chatbot-rag.png)

***Hình 3.5. Thiết kế giao diện Trợ lý Chatbot AI RAG (`/chat`)***

---

#### 4. Thiết kế giao diện Dashboard Quản lý hồ sơ tuyển sinh (`/dashboard/admissions`)
Phân hệ nội bộ của cán bộ tuyển sinh sử dụng bố cục `DashboardLayout` với thanh điều hướng bên trái, 4 thẻ chỉ số KPI thời gian thực (*Tổng hồ sơ*, *Chờ xử lý*, *Đang tư vấn*, *Đã nhập học*), thanh tìm kiếm/lọc đa tiêu chí theo trạng thái và ngành học, bảng danh sách hồ sơ cùng **Modal / Drawer xử lý hồ sơ** cho phép chuyển trạng thái và lưu nhật ký cuộc gọi (`consultation_notes`) ngay trên cùng màn hình.

![Hình 3.6. Thiết kế giao diện Dashboard quản lý hồ sơ tuyển sinh](images/hinh-3-6-wireframe-dashboard-admissions.png)

***Hình 3.6. Thiết kế giao diện Dashboard quản lý hồ sơ tuyển sinh (`/dashboard/admissions`)***


---

#### 5. Thiết kế giao diện Quản trị hệ thống (Admin Dashboard)
Phân hệ dành riêng cho Quản trị viên (`Role: Admin`) tổ chức theo bố cục `DashboardLayout` gồm: thanh điều hướng trái quản lý toàn diện (*Tổng quan, Tài khoản & RBAC, Ngành & Học phí, Kho tài liệu RAG, Audit Logs*), dãy 4 thẻ KPI giám sát toàn hệ thống, thanh công cụ tìm kiếm/nạp tài liệu mới, bảng dữ liệu trung tâm và ngăn kéo **Drawer / Modal** thực hiện phân quyền, lập chỉ mục lại (Re-index RAG) và tra cứu nhật ký hệ thống.

![Hình 3.7. Thiết kế giao diện Quản trị hệ thống Admin](images/hinh-3-7-wireframe-admin.png)

***Hình 3.7. Thiết kế giao diện Quản trị hệ thống (Admin Dashboard)***

---

#### 6. Thiết kế giao diện Đăng ký & Đăng nhập tài khoản (`/login`, `/register`)
Sử dụng khung bố cục tách đôi (`AuthLayout`): cột trái giới thiệu nhận diện Trường Đại học DATNDVH, quyền lợi theo dõi tiến độ tại Cổng thí sinh (`/portal`) và tiêu chuẩn bảo mật **Argon2id / JWT**; cột phải chứa tab chuyển đổi *Đăng nhập / Đăng ký*, biểu mẫu kiểm tra ràng buộc dữ liệu thời gian thực (Zod validation), nút xác nhận, khôi phục mật khẩu, đăng nhập nhanh OAuth (Google) và khung cảnh báo lỗi xác thực.

![Hình 3.8. Thiết kế giao diện Đăng ký và Đăng nhập tài khoản](images/hinh-3-8-wireframe-auth.png)

***Hình 3.8. Thiết kế giao diện Đăng ký và Đăng nhập tài khoản (`/login`, `/register`)***


---

### 3.2.4. Thiết kế giao diện trên điện thoại (Mobile Wireframe)

Nhằm đáp ứng trải nghiệm mượt mà trên màn hình điện thoại thông minh (`375 x 812 pixels`), toàn bộ 5 màn hình chức năng trọng tâm trên máy tính đều được thiết kế phiên bản Responsive Mobile với bố cục một cột, thanh điều hướng Hamburger/Drawer trượt, danh sách dạng thẻ (Card View) và ngăn kéo dưới (Bottom Sheet):

1. **Trang chủ Cổng tuyển sinh trên Mobile**:
   ![Hình 3.9. Thiết kế giao diện Mobile Trang chủ](images/mobile-trang-chu.png)
   ***Hình 3.9. Thiết kế giao diện Mobile — Trang chủ Cổng tuyển sinh***

2. **Trợ lý Chatbot AI RAG (`/chat`) trên Mobile**:
   ![Hình 3.10. Thiết kế giao diện Mobile Chatbot AI RAG](images/mobile-chatbot-rag.png)
   ***Hình 3.10. Thiết kế giao diện Mobile — Trợ lý Chatbot AI RAG***

3. **Dashboard Quản lý hồ sơ tuyển sinh trên Mobile**:
   ![Hình 3.11. Thiết kế giao diện Mobile Dashboard Tuyển sinh](images/mobile-dashboard-admissions.png)
   ***Hình 3.11. Thiết kế giao diện Mobile — Dashboard Quản lý hồ sơ tuyển sinh***

4. **Quản trị hệ thống (Admin Dashboard) trên Mobile**:
   ![Hình 3.12. Thiết kế giao diện Mobile Admin Dashboard](images/mobile-admin.png)
   ***Hình 3.12. Thiết kế giao diện Mobile — Quản trị hệ thống (Admin)***

5. **Đăng ký & Đăng nhập tài khoản trên Mobile**:
   ![Hình 3.13. Thiết kế giao diện Mobile Đăng ký và Đăng nhập](images/mobile-auth.png)
   ***Hình 3.13. Thiết kế giao diện Mobile — Đăng ký & Đăng nhập tài khoản***


---

## 3.3 THIẾT KẾ LỚP

Dựa trên kết quả khảo sát và đặc tả 6 Use Case trọng tâm ở Chương 2 (**UC_01** đến **UC_06**), phần này trình bày thiết kế chi tiết thuộc tính và phương thức cho **4 lớp chủ đạo quan trọng nhất** của hệ thống **UniAd AI**:
1. Lớp **`User`**: Phục vụ **UC_01** (Đăng ký, đăng nhập Argon2id, JWT, chống Brute-force và phân quyền RBAC `admin`, `staff`, `candidate`).
2. Lớp **`Program`**: Phục vụ **UC_02** (Tra cứu danh mục ngành đào tạo, lọc theo Khoa/tổ hợp môn, xem điểm chuẩn tham khảo, học phí và học bổng Khát vọng DATNDVH).
3. Lớp **`AdmissionsApplication`**: Phục vụ **UC_04, UC_05, UC_06** (Nộp phiếu đăng ký xét tuyển, tải ảnh học bạ, cấp mã UUID, theo dõi tại Cổng thí sinh `/portal`, tiếp nhận và ghi chú cuộc gọi `consultation_notes`).
4. Lớp **`ChatSession`**: Phục vụ **UC_03** (Tư vấn tự động 24/7 qua Chatbot AI RAG với Google Gemini, trích dẫn số trang Đề án 2026 `message_sources`, dự phòng `faqs` và đánh giá `chat_feedbacks`).

---

### 3.3.1. Một số biểu đồ lớp

**Bảng 3.1. Lớp User (Quản lý tài khoản và phân quyền RBAC — UC_01)**

| Phương thức | Thuộc tính |
|---|---|
| + register(data: Object): Promise<User><br/>+ verifyPassword(plainPassword: String): Promise<Boolean><br/>+ generateAuthTokens(): TokenPair<br/>+ refreshAccessToken(refreshToken: String): Promise<String><br/>+ toggleActiveStatus(): Promise<User><br/>+ checkBruteForceLock(): Boolean | - id: Number<br/>- email: String<br/>- password_hash: String<br/>- full_name: String<br/>- phone: String<br/>- role: Enum("admin", "staff", "candidate")<br/>- is_active: Boolean<br/>- failed_attempts: Number<br/>- locked_until: Date<br/>- created_at: Date<br/>- updated_at: Date |

**Bảng 3.2. Lớp Program (Quản lý ngành đào tạo, điểm chuẩn & học phí — UC_02)**

| Phương thức | Thuộc tính |
|---|---|
| + getActivePrograms(filters: Object): Promise<Array<Program>><br/>+ filterByBlockAndScore(block: String, score: Number): Promise<Array<Program>><br/>+ getProgramDetail(id: Number): Promise<ProgramDetail><br/>+ createProgram(data: Object): Promise<Program><br/>+ updateProgram(id: Number, data: Object): Promise<Boolean> | - id: Number<br/>- faculty_id: Number<br/>- code: String<br/>- name: String<br/>- slug: String<br/>- quota: Number<br/>- subject_blocks: Array<String><br/>- benchmark_score: Number<br/>- tuition_fee: Number<br/>- curriculum_details: String<br/>- is_active: Boolean<br/>- created_at: Date<br/>- updated_at: Date |

**Bảng 3.3. Lớp AdmissionsApplication (Quản lý hồ sơ xét tuyển & nhật ký tư vấn — UC_04, UC_05, UC_06)**

| Phương thức | Thuộc tính |
|---|---|
| + submitApplication(data: Object): Promise<AdmissionsApplication><br/>+ uploadTranscript(file: File): Promise<String><br/>+ generateApplicationCode(): String<br/>+ getPortalApplications(userId: Number): Promise<Array<AdmissionsApplication>><br/>+ filterByStatus(status: String, keyword: String): Promise<Array<AdmissionsApplication>><br/>+ updateStatusAndNote(id: Number, status: String, note: String, staffId: Number): Promise<Boolean> | - id: Number<br/>- application_code: String<br/>- user_id: Number<br/>- full_name: String<br/>- phone: String<br/>- email: String<br/>- identity_card: String<br/>- high_school: String<br/>- province: String<br/>- program_id: Number<br/>- method_id: Number<br/>- transcript_url: String<br/>- status: Enum("pending", "in_progress", "contacted", "enrolled", "cancelled")<br/>- consultation_notes: Array<ConsultationNote><br/>- created_at: Date<br/>- updated_at: Date |

**Bảng 3.4. Lớp ChatSession (Quản lý phiên hội thoại Chatbot AI RAG — UC_03)**

| Phương thức | Thuộc tính |
|---|---|
| + sendPrompt(query: String): Promise<ChatReply><br/>+ checkPromptInjection(query: String): Boolean<br/>+ retrieveRagChunks(query: String): Promise<Array<DocumentChunk>><br/>+ generateGeminiReply(prompt: String, chunks: Array): Promise<ChatReply><br/>+ fallbackFromFaq(query: String): Promise<ChatReply><br/>+ submitFeedback(messageId: String, rating: Number): Promise<Boolean> | - session_id: String<br/>- user_id: Number<br/>- channel: Enum("website", "widget")<br/>- messages: Array<ChatMessage><br/>- sources: Array<MessageSource><br/>- feedbacks: Array<ChatFeedback><br/>- created_at: Date<br/>- updated_at: Date |

---

### 3.3.2. Sơ đồ lớp

Sơ đồ lớp mô tả cấu trúc các thực thể dữ liệu cốt lõi trong hệ thống **UniAd AI** cùng mối quan hệ giữa người dùng (`User`), danh mục ngành đào tạo (`Program`), hồ sơ xét tuyển (`AdmissionsApplication`), nhật ký chăm sóc (`ConsultationNote`) và phiên hội thoại Chatbot AI RAG (`ChatSession`, `ChatMessage`, `MessageSource`). Trong đó, `ConsultationNote` gắn chặt theo quan hệ hợp thành (*Composition*) với hồ sơ xét tuyển, còn `ChatMessage` và `MessageSource` thuộc thành phần cấu tạo của mỗi phiên hội thoại nhằm đảm bảo tính toàn vẹn dữ liệu lịch sử và minh bạch trích dẫn số trang Đề án tuyển sinh 2026.

```plantuml
@startuml
skinparam linetype ortho
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontSize 11
skinparam classAttributeIconSize 0
skinparam nodesep 40
skinparam ranksep 45
hide empty methods

skinparam class {
    BackgroundColor #F5F5F5
    BorderColor #555555
    HeaderBackgroundColor #E2E8F0
    FontColor #111111
}

class Program {
    +id: Number
    +faculty_id: Number
    +code: String
    +name: String
    +quota: Number
    +subject_blocks: Array<String>
    +benchmark_score: Number
    +tuition_fee: Number
    +is_active: Boolean
}

class User {
    +id: Number
    +email: String
    +password_hash: String
    +full_name: String
    +phone: String
    +role: RoleEnum
    +is_active: Boolean
    +created_at: Date
}

class AdmissionsApplication {
    +id: Number
    +application_code: String
    +user_id: Number
    +full_name: String
    +phone: String
    +identity_card: String
    +high_school: String
    +program_id: Number
    +method_id: Number
    +transcript_url: String
    +status: AppStatusEnum
    +created_at: Date
}

class ConsultationNote <<Dependent>> {
    +id: Number
    +application_id: Number
    +staff_id: Number
    +content: String
    +created_at: Date
}

class ChatSession {
    +session_id: String
    +user_id: Number
    +channel: ChannelEnum
    +status: ChatStatusEnum
    +created_at: Date
}

class ChatMessage <<Dependent>> {
    +id: String
    +session_id: String
    +sender: SenderEnum
    +content: String
    +rating: Number
    +created_at: Date
}

class MessageSource <<Citation>> {
    +id: Number
    +message_id: String
    +document_name: String
    +section_title: String
    +page_number: Number
    +confidence_score: Float
}

Program "1" -- "0..*" AdmissionsApplication : được đăng ký
User "0..1" -- "0..*" AdmissionsApplication : nộp / xử lý
AdmissionsApplication "1" *-- "0..*" ConsultationNote : chứa nhật ký

User "0..1" -right- "0..*" ChatSession : khởi tạo
ChatSession "1" *-- "1..*" ChatMessage : chứa tin nhắn
ChatMessage "1" *-- "0..*" MessageSource : trích dẫn RAG

@enduml
```

***Hình 3.14. Sơ đồ lớp của hệ thống UniAd AI***

---

### 3.3.3. Biểu đồ trình tự minh họa thiết kế lớp

Để minh họa luồng truyền thông điệp giữa các lớp/đối tượng đã thiết kế ở Mục 3.3.1, dưới đây trình bày **2 biểu đồ trình tự mức thiết kế** cho 2 Use Case trọng tâm khớp hoàn toàn với Chương 2 (**UC_03** và **UC_04 / UC_06**).

#### 1. Biểu đồ trình tự thiết kế: Tư vấn tự động qua Chatbot AI RAG (UC_03)

```plantuml
@startuml
skinparam style strictuml
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontSize 11

skinparam sequence {
    ParticipantBackgroundColor #CFD5DF
    ParticipantBorderColor #334155
    ActorBackgroundColor #CFD5DF
    ActorBorderColor #334155
    ArrowColor #1E293B
}

actor "Candidate" as User
participant ":ChatbotPage" as UI
participant ":ChatController" as Ctrl
participant ":ChatSession" as Session
participant ":Google Gemini API" as Gemini

mainframe sd Design Sequence - UC_03 Chatbot AI RAG

User -> UI : sendPrompt(query)
activate UI
UI -> Ctrl : POST /api/v1/chat/send {session_id, query}
activate Ctrl

Ctrl -> Session : checkPromptInjection(query)
activate Session
Session --> Ctrl : isSafe = true
deactivate Session

Ctrl -> Session : retrieveRagChunks(query)
activate Session
Session --> Ctrl : chunks[] (document_chunks_metadata)
deactivate Session

alt Gemini API khả dụng
    Ctrl -> Gemini : generateGeminiReply(query, chunks)
    activate Gemini
    Gemini --> Ctrl : {reply, sources[] (message_sources)}
    deactivate Gemini
else Mất kết nối Gemini API (Fallback)
    Ctrl -> Session : fallbackFromFaq(query)
    activate Session
    Session --> Ctrl : {reply (from faqs)}
    deactivate Session
end

Ctrl --> UI : 200 OK {reply, sources[]}
deactivate Ctrl
UI --> User : Hiển thị câu trả lời & Hộp trích dẫn số trang

opt Thí sinh đánh giá phản hồi
    User -> UI : submitFeedback(messageId, rating)
    UI -> Ctrl : POST /api/v1/chat/feedback
    Ctrl -> Session : submitFeedback(messageId, rating)
end

deactivate UI
@enduml
```

***Hình 3.15. Biểu đồ trình tự mức thiết kế — Tư vấn tự động qua Chatbot AI RAG (UC_03)***

---

#### 2. Biểu đồ trình tự thiết kế: Nộp hồ sơ và chăm sóc tuyển sinh (UC_04 & UC_06)

```plantuml
@startuml
skinparam style strictuml
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontSize 11

skinparam sequence {
    ParticipantBackgroundColor #CFD5DF
    ParticipantBorderColor #334155
    ActorBackgroundColor #CFD5DF
    ActorBorderColor #334155
    ArrowColor #1E293B
}

actor "Candidate" as Cand
participant ":AdmissionsFormUI" as FormUI
participant ":AdmissionsController" as Ctrl
participant ":AdmissionsApplication" as App
participant ":StaffDashboardUI" as StaffUI
actor "Staff" as Staff

mainframe sd Design Sequence - UC_04 & UC_06 AdmissionsApplication

opt Thí sinh đính kèm ảnh học bạ THPT
    Cand -> FormUI : uploadTranscript(file)
    activate FormUI
    FormUI -> App : uploadTranscript(file)
    activate App
    App --> FormUI : transcript_url (< 5MB)
    deactivate App
end

Cand -> FormUI : submitApplication(formData)
FormUI -> Ctrl : POST /api/v1/admissions/register
activate Ctrl
Ctrl -> App : submitApplication(data)
activate App
App -> App : generateApplicationCode()
App --> Ctrl : {application_code, status: "pending"}
deactivate App
Ctrl --> FormUI : 201 Created {application_code}
deactivate Ctrl
FormUI --> Cand : Chuyển đến Trang cảm ơn (/cam-on)
deactivate FormUI

Staff -> StaffUI : filterByStatus("pending", keyword)
activate StaffUI
StaffUI -> Ctrl : GET /api/v1/admissions/leads?status=pending
activate Ctrl
Ctrl -> App : filterByStatus("pending", keyword)
activate App
App --> Ctrl : List<AdmissionsApplication>
deactivate App
Ctrl --> StaffUI : 200 OK (applications[])
deactivate Ctrl

Staff -> StaffUI : updateStatusAndNote(id, "contacted", note)
StaffUI -> Ctrl : PUT /api/v1/admissions/applications/:id/status
activate Ctrl
Ctrl -> App : updateStatusAndNote(id, "contacted", note, staffId)
activate App
App --> Ctrl : updated = true (saved consultation_notes)
deactivate App
Ctrl --> StaffUI : 200 OK (Đồng bộ sang /portal)
deactivate Ctrl
StaffUI --> Staff : Cập nhật Dashboard thành công
deactivate StaffUI
@enduml
```

***Hình 3.16. Biểu đồ trình tự mức thiết kế — Nộp hồ sơ và chăm sóc tuyển sinh (UC_04 & UC_06)***


---

## 3.4. Thiết kế cơ sở dữ liệu MySQL

Hệ thống **UniAd AI** sử dụng hệ quản trị cơ sở dữ liệu quan hệ **MySQL Server 8.0** (Storage Engine **InnoDB**, bảng mã **`utf8mb4_unicode_ci`**) kết hợp thư viện **`mysql2/promise`** với cơ chế **Connection Pool** và truy vấn tham số hóa (*Prepared Statements*). Cơ sở dữ liệu `uniad_datndvh` được chuẩn hóa theo chuẩn **3NF** với đầy đủ **32 bảng quan hệ**, kết hợp chặt chẽ các ràng buộc khóa ngoại (`FOREIGN KEY`) và chỉ mục (`INDEX`) trên các trường tra cứu trọng yếu nhằm đảm bảo tính toàn vẹn dữ liệu, tránh dư thừa và tối ưu hiệu năng truy vấn cao.

### Biểu đồ thực thể liên kết (E-R Diagram)

```plantuml
@startuml
skinparam linetype ortho
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontSize 11
skinparam nodesep 35
skinparam ranksep 40

skinparam entity {
    BackgroundColor #F5F5F5
    BorderColor #334155
    HeaderBackgroundColor #CFD5DF
    FontColor #0F172A
}

entity "users" as users {
    * id : INT <<PK>>
    --
    * email : VARCHAR(191) <<UQ>>
    password_hash : VARCHAR(255)
    * full_name : VARCHAR(150)
    phone : VARCHAR(20)
    role : ENUM
    is_active : BOOLEAN
    token_version : INT
}

entity "faculties" as faculties {
    * id : INT <<PK>>
    --
    * code : VARCHAR(50) <<UQ>>
    * name : VARCHAR(255)
    * slug : VARCHAR(191) <<UQ>>
    is_active : BOOLEAN
}

entity "programs" as programs {
    * id : INT <<PK>>
    --
    * faculty_id : INT <<FK>>
    * code : VARCHAR(50) <<UQ>>
    * name : VARCHAR(255)
    * slug : VARCHAR(191) <<UQ>>
    degree_level : VARCHAR(100)
    is_active : BOOLEAN
}

entity "tuition_policies" as tuition {
    * id : INT <<PK>>
    --
    * program_id : INT <<FK>>
    * admission_year_id : INT <<FK>>
    * tuition_per_semester : DECIMAL(15,2)
    tuition_per_credit : DECIMAL(15,2)
}

entity "consultation_requests" as consult {
    * id : INT <<PK>>
    --
    candidate_user_id : INT <<FK>>
    interested_program_id : INT <<FK>>
    interested_method_id : INT <<FK>>
    * candidate_name : VARCHAR(150)
    * candidate_phone : VARCHAR(20)
    high_school : VARCHAR(255)
    status : ENUM
}

entity "consultation_notes" as notes {
    * id : INT <<PK>>
    --
    * consultation_request_id : INT <<FK>>
    * staff_id : INT <<FK>>
    * content : TEXT
    call_result : VARCHAR(100)
}

entity "conversations" as conv {
    * id : VARCHAR(64) <<PK>>
    --
    user_id : INT <<FK>>
    session_cookie_id : VARCHAR(191)
    channel : ENUM
    status : ENUM
}

entity "chat_messages" as msgs {
    * id : VARCHAR(64) <<PK>>
    --
    * conversation_id : VARCHAR(64) <<FK>>
    * sender : ENUM
    * content : TEXT
    created_at : DATETIME
}

entity "message_sources" as sources {
    * id : INT <<PK>>
    --
    * message_id : VARCHAR(64) <<FK>>
    * document_name : VARCHAR(255)
    section_title : VARCHAR(255)
    page_number : INT
    confidence_score : FLOAT
}

entity "knowledge_documents" as kdocs {
    * id : INT <<PK>>
    --
    * title : VARCHAR(255)
    file_path : VARCHAR(500)
    status : ENUM
    total_chunks : INT
}

entity "document_chunks_metadata" as chunks {
    * id : INT <<PK>>
    --
    * document_id : INT <<FK>>
    vector_point_id : VARCHAR(100)
    * chunk_index : INT
    * chunk_text : TEXT
    page_number : INT
}

faculties ||--o{ programs : "quản lý"
programs ||--o{ tuition : "áp dụng"
programs ||--o{ consult : "được đăng ký"
users |o--o{ consult : "nộp hồ sơ"
consult ||--o{ notes : "chứa ghi chú"
users ||--o{ notes : "cán bộ ghi nhận"

users |o--o{ conv : "khởi tạo"
conv ||--o{ msgs : "chứa tin nhắn"
msgs ||--o{ sources : "trích dẫn nguồn"
kdocs ||--o{ chunks : "phân mảnh"

@enduml
```

***Hình 3.17. Biểu đồ thực thể liên kết (E-R Diagram) các thực thể cốt lõi hệ thống UniAd AI***

#### Giải thích các mối quan hệ chính trong sơ đồ E-R:
- **`faculties` (1) – (n) `programs`**: Một Khoa trực thuộc quản lý nhiều ngành đào tạo (`ON DELETE RESTRICT` để tránh xóa nhầm Khoa đang có ngành).
- **`programs` (1) – (n) `tuition_policies`**: Mỗi ngành đào tạo có thể có nhiều chính sách học phí theo từng năm tuyển sinh (`ON DELETE CASCADE`).
- **`users` (0..1) – (n) `consultation_requests`**: Thí sinh đã đăng nhập có thể nộp nhiều phiếu đăng ký xét tuyển/tư vấn; khách vãng lai chưa có tài khoản vẫn nộp được hồ sơ (`candidate_user_id = NULL`, `ON DELETE SET NULL`).
- **`consultation_requests` (1) – (n) `consultation_notes`**: Một hồ sơ tuyển sinh lưu lại nhiều biên bản cuộc gọi chăm sóc của cán bộ tuyển sinh (`staff_id` tham chiếu `users.id`).
- **`users` (0..1) – (n) `conversations` (1) – (n) `chat_messages` (1) – (n) `message_sources`**: Mỗi phiên trò chuyện chứa nhiều tin nhắn; mỗi câu trả lời của Chatbot AI gắn kèm một hoặc nhiều bản ghi bằng chứng trích dẫn (tên đề án, đề mục, số trang, điểm tin cậy).
- **`knowledge_documents` (1) – (n) `document_chunks_metadata`**: Mỗi tài liệu Đề án tuyển sinh sau khi tải lên được phân mảnh thành nhiều đoạn văn bản (`chunks`) kèm số trang để động cơ RAG truy xuất.

---

### 3.4.1. Danh sách bảng

Cơ sở dữ liệu uniad_datndvh trong MySQL Server 8.0 gồm đầy đủ **32 bảng** (từ **Bảng 3.5** đến **Bảng 3.36**), được tổ chức thành 7 nhóm nghiệp vụ:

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


---

## KẾT LUẬN CHƯƠNG 3

Chương 3 đã hoàn thiện bản thiết kế chi tiết cho hệ thống **UniAd AI**, từ kiến trúc phân tầng ba lớp Client – Server tích hợp dịch vụ **AI RAG (FastAPI + Google Gemini)**, thiết kế tổng quan và chi tiết các gói mã nguồn (`frontend.src`, `backend.src`, `ai_service.app`), chuẩn hóa quy tắc thiết kế giao diện kèm bộ Wireframe trên máy tính và điện thoại, cho đến thiết kế các lớp chủ đạo, sơ đồ lớp và cấu trúc chi tiết toàn bộ **32 bảng** chuẩn hóa 3NF trong cơ sở dữ liệu **MySQL Server 8.0 (`uniad_datndvh`)**. Đặc biệt, việc thiết kế cơ chế quản trị kho tri thức phân mảnh (`document_chunks_metadata`), lưu vết nguồn trích dẫn số trang (`message_sources`), nhật ký tư vấn (`consultation_notes`) và lớp trung gian bảo mật Argon2id/JWT/RBAC là nền tảng kỹ thuật vững chắc để triển khai lập trình, tích hợp và kiểm thử toàn diện hệ thống ở Chương 4.
