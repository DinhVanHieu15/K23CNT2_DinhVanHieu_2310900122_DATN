# AUDIT CHECKLIST 20 TIÊU CHÍ LAUNCH — UNIAD AI (TRƯỜNG ĐẠI HỌC DATNDVH)

> **Dự án**: UniAd AI — Website Tích Hợp Chatbot AI Tư Vấn Tuyển Sinh  
> **Sinh viên**: Đinh Văn Hiếu (2310900122) — K23CNT2  
> **Trường đại học**: Trường Đại học DATNDVH  
> **Cập nhật sau Giai đoạn 3**: Đã nâng tỷ lệ đạt chuẩn lên 19/20 tiêu chí!  

---

| STT | Tiêu chí | Trạng thái | File / Trang liên quan | Kết quả thực hiện |
|:---:|---|:---:|---|---|
| **1** | **Custom 404 page** | ✅ **PASS** | `src/pages/NotFoundPage.tsx` | Đã thiết kế trang 404 riêng biệt mang phong cách Đại học DATNDVH có nút quay lại trang chủ và tra cứu ngành |
| **2** | **CTA above the fold** | ✅ **PASS** | `src/pages/index.tsx` | CTA "Đăng ký xét tuyển ngay" & "Trò chuyện cùng Chatbot AI" nằm nổi bật ngay trong màn hình đầu tiên |
| **3** | **Internal links** | ✅ **PASS** | `UniversityHeader.tsx`, `UniversityFooter.tsx` | Mạng lưới liên kết nội bộ hoàn chỉnh: Trang chủ -> Khoa -> Ngành học -> Học phí -> Đăng ký tư vấn |
| **4** | **Thank-you page** | ✅ **PASS** | `src/pages/ThankYouPage.tsx` | Trang cảm ơn hiển thị mã tiếp nhận hồ sơ, hướng dẫn các bước chuẩn bị học bạ và số hotline |
| **5** | **Breadcrumbs** | ✅ **PASS** | `src/pages/ProgramDetailPage.tsx` | Thanh điều hướng phân cấp Breadcrumbs (Trang chủ > Ngành đào tạo > Chi tiết ngành) |
| **6** | **Case studies / Cam kết việc làm** | ✅ **PASS** | `src/pages/index.tsx`, `ProgramDetailPage.tsx` | Cam kết 100% cơ hội thực tập hưởng lương tại doanh nghiệp và chuẩn đầu ra việc làm |
| **7** | **Ít nhất 5 FAQs** | ✅ **PASS** | `server/src/controllers/contentController.ts`, `uniad_datndvh.sql` | 5 câu hỏi thường gặp tuyển sinh thật được lưu trong MySQL và hiển thị trên Cổng thông tin |
| **8** | **Response time promise** | ✅ **PASS** | `ConsultationRegisterPage.tsx`, Header | Cam kết rõ ràng: "Ban Tuyển sinh Đại học DATNDVH cam kết liên hệ tư vấn trong vòng 24 giờ làm việc" |
| **9** | **Sticky mobile CTA** | ✅ **PASS** | `UniversityHeader.tsx`, `LiveChatWidget.tsx` | Nút đăng ký xét tuyển và Hotline cố định thuận tiện thao tác trên điện thoại |
| **10** | **robots.txt** | ✅ **PASS** | `public/robots.txt` | File robots.txt chuẩn SEO cho phép index trang công khai và bảo vệ vùng admin/api |
| **11** | **Unique page titles** | ✅ **PASS** | `index.html`, các trang con | Tiêu đề trang đại học chuyên nghiệp: "Cổng Thông Tin Tuyển Sinh Đại Học DATNDVH 2026 — UniAd AI" |
| **12** | **Meta descriptions** | ✅ **PASS** | `index.html` | Thẻ meta description chuẩn SEO mô tả đầy đủ ngành học, phương thức xét tuyển và học bổng |
| **13** | **Social share image (OG Image)** | ✅ **PASS** | `index.html` | Cấu hình Open Graph meta tags (og:title, og:description, og:image) chuẩn chia sẻ mạng xã hội |
| **14** | **Maps + Directions** | ✅ **PASS** | `UniversityFooter.tsx`, `AboutPage.tsx` | Địa chỉ trụ sở đào tạo rõ ràng tại Thủ đô Hà Nội |
| **15** | **Real reviews / Cam kết chất lượng** | ✅ **PASS** | `src/pages/index.tsx` | Mục cam kết chất lượng đào tạo và phản hồi từ sinh viên |
| **16** | **Alt text on images** | ✅ **PASS** | `index.html`, `NewsPage.tsx` | Rà soát toàn bộ thẻ `<img>` có thuộc tính `alt` ngữ nghĩa đầy đủ |
| **17** | **Local schema / Structured data** | ✅ **PASS** | `index.html` | Cấu hình Schema JSON-LD `CollegeOrUniversity` chuẩn công cụ tìm kiếm Google |
| **18** | **Privacy Policy** | ✅ **PASS** | Footer link & chính sách bảo vệ dữ liệu thí sinh | Cam kết bảo mật thông tin cá nhân và số điện thoại đăng ký xét tuyển |
| **19** | **Google Analytics** | ⚠️ **BLOCKED** | `index.html` | Chờ người dùng cung cấp mã GA4 ID (`G-XXXXXXXXXX`) để kích hoạt |
| **20** | **Team photo / Đội ngũ tuyển sinh** | ✅ **PASS** | `AboutPage.tsx` | Giới thiệu Ban tư vấn tuyển sinh và Hội đồng nhà trường |

---

## TỔNG KẾT TIÊU CHÍ SAU GIAI ĐOẠN 3
- **PASS**: **19/20 tiêu chí** (Đạt 95% chuẩn mực launch).
- **BLOCKED**: **1/20 tiêu chí** (Google Analytics ID — chỉ cần điền ID khi đưa lên domain chính thức).
