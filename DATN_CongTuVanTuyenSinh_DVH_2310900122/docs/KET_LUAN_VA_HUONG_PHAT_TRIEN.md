# KẾT LUẬN

> **Đề tài**: Xây dựng Cổng thông tin và Trợ lý Chatbot AI tư vấn tuyển sinh đại học trực tuyến (UniAd AI)  
> **Cơ sở đào tạo**: Trường Đại học DATNDVH (Mã trường: `DATNDVH`)  
> **Sinh viên thực hiện**: **Đinh Văn Hiếu** — **MSV**: `2310900122` — **Lớp**: `K23CNT2`  

---

## 1. Kết quả đạt được

Sau quá trình nghiên cứu, khảo sát nghiệp vụ, phân tích thiết kế và lập trình triển khai, đồ án **“Xây dựng Cổng thông tin và Trợ lý Chatbot AI tư vấn tuyển sinh đại học trực tuyến (UniAd AI)”** cho Trường Đại học DATNDVH đã hoàn thành đầy đủ các mục tiêu đề ra:

- **Về mặt lý thuyết**: Nắm vững quy trình nghiệp vụ truyền thông và quản lý hồ sơ tuyển sinh đại học; thành thạo phương pháp phân tích, thiết kế hệ thống hướng đối tượng theo chuẩn UML (Use Case, Sequence, Activity, Package, Class, E-R Diagram); làm chủ kiến trúc phân tầng ba lớp Client – Server / RESTful API, kỹ thuật chuẩn hóa cơ sở dữ liệu quan hệ 3NF, an toàn ứng dụng web (Argon2id, JWT, RBAC, CSRF, IDOR) và nguyên lý vận hành của **Generative AI kết hợp kỹ thuật RAG (Retrieval-Augmented Generation)** nhằm hạn chế ảo giác thông tin.
- **Về mặt sản phẩm**: Xây dựng thành công hệ thống Full-Stack hoàn chỉnh bằng **React 19, TypeScript, Node.js/Express, MySQL Server 8.0** kết hợp dịch vụ **Python/FastAPI & Google Gemini** với cơ sở dữ liệu gồm **32 bảng quan hệ chuẩn 3NF**, bao gồm các phân hệ liên thông chặt chẽ:
  - **Cổng thông tin tuyển sinh công khai và Widget nổi**: Hiển thị đồng bộ thông tin tuyển sinh 2026, danh mục 14 ngành đào tạo thuộc 4 Khoa, biểu phí học phí, chính sách Học bổng Khát vọng DATNDVH (100%, 50%, 30%), 04 phương thức xét tuyển và biểu mẫu đăng ký tư vấn trực tuyến có kiểm tra ràng buộc dữ liệu (Zod) cùng cơ chế chống spam (`Rate Limiting`).
  - **Trợ lý Chatbot AI Tuyển sinh ứng dụng RAG (`/chat`)**: Giải đáp tự động 24/7 bằng tiếng Việt tự nhiên dựa trên kho tri thức Đề án tuyển sinh 2026 (`document_chunks_metadata`), đính kèm **hộp nguồn trích dẫn chính xác đề mục và số trang (`message_sources`)**, hỗ trợ đánh giá 1–5 sao (`chat_feedback`), tự động từ chối các câu hỏi ngoài phạm vi để chống ảo giác và kích hoạt cơ chế dự phòng `faqs` khi mất kết nối API bên ngoài.
  - **Cổng Thí sinh (`/portal`) và Hệ thống Quản trị Tuyển sinh nội bộ (`/dashboard`)**: Cho phép thí sinh theo dõi tiến độ xử lý hồ sơ theo thời gian thực; cung cấp cho Cán bộ tuyển sinh và Quản trị viên đầy đủ công cụ quản lý danh sách hồ sơ (`consultation_requests`), ghi nhận nhật ký cuộc gọi chăm sóc (`consultation_notes`), quản trị kho tài liệu RAG & tái lập chỉ mục (*Re-index*), giám sát nhật ký kiểm toán (`audit_logs`) và sao lưu CSDL tự động. Toàn bộ hệ thống được bảo vệ bằng **Argon2id**, **JWT**, phân quyền **RBAC**, chống **IDOR/CSRF** và đã vượt qua **16/16 kịch bản kiểm thử trọng tâm (tỷ lệ 100% Pass)**.

---

## 2. Hạn chế còn tồn tại

Do giới hạn về thời gian thực hiện và nguồn lực triển khai ở quy mô đồ án tốt nghiệp, hệ thống vẫn còn một số điểm có thể tiếp tục hoàn thiện:

- Hệ thống chưa tích hợp công nghệ nhận dạng ký tự quang học (**OCR**) để tự động bóc tách điểm số từ ảnh chụp học bạ THPT tải lên; cán bộ tuyển sinh hiện vẫn cần kiểm tra và đối chiếu thủ công ảnh minh chứng.
- Kênh tương tác hiện tập trung trên nền tảng Web (Cổng thông tin và Widget nổi), chưa kết nối trực tiếp hai chiều tới các nền tảng nhắn tin phổ biến như **Zalo OA / Zalo Mini App** hay **Facebook Messenger** để gửi thông báo tiến độ hồ sơ tự động đa kênh.
- Cơ chế phân công hồ sơ đăng ký tư vấn cho cán bộ tuyển sinh vẫn thực hiện thủ công, chưa áp dụng thuật toán chia đầu mối tự động (*Round-Robin*) cân bằng theo chuyên ngành và tải xử lý của từng tư vấn viên.
- Ứng dụng hiện mới vận hành và kiểm thử chủ yếu trên môi trường máy chủ cục bộ; cơ chế giới hạn tần suất còn lưu tạm trong bộ nhớ RAM và chưa triển khai thử nghiệm chịu tải thực tế trên hạ tầng đám mây quy mô lớn vào thời điểm công bố điểm chuẩn.

---

## 3. Hướng phát triển trong tương lai

Để nâng cao tính thực tiễn và sẵn sàng mở rộng cho công tác chuyển đổi số tuyển sinh đại học quy mô lớn, đề tài định hướng các bước phát triển tiếp theo như sau:

- **Tích hợp AI Vision / OCR đọc học bạ tự động**: Cho phép thí sinh chụp ảnh học bạ THPT hoặc phiếu điểm thi để hệ thống tự động trích xuất điểm các môn, tính tổng điểm theo từng tổ hợp xét tuyển (`A00, A01, D01...`) và gợi ý các ngành có xác suất trúng tuyển cao nhất.
- **Mở rộng tư vấn đa kênh qua Zalo Mini App & ZNS**: Tích hợp Chatbot AI RAG lên Zalo OA / Zalo Mini App và gửi tin nhắn **Zalo ZNS / SMS** tự động khi thí sinh nộp hồ sơ thành công, khi trạng thái hồ sơ thay đổi hoặc nhắc lịch nộp học bạ gốc.
- **Tự động hóa phân bổ hồ sơ và hoàn thiện quy trình xét tuyển trực tuyến**: Xây dựng thuật toán phân công hồ sơ tự động (*Round-Robin*) theo hiệu suất cán bộ tuyển sinh, bổ sung cổng thanh toán lệ phí xét tuyển trực tuyến (VietQR) và chuẩn hóa xuất dữ liệu tương thích với Cổng thông tin tuyển sinh của Bộ Giáo dục và Đào tạo.
- **Nâng cấp hạ tầng triển khai Cloud & Vector Search chuyên dụng**: Đóng gói triển khai trên hạ tầng đám mây bằng **Docker / Kubernetes**, sử dụng **Redis** làm lớp bộ nhớ đệm và Rate Limiting phân tán, kết hợp cơ sở dữ liệu vector chuyên dụng (**Qdrant / ChromaDB**) nhằm duy trì tốc độ truy xuất ngữ nghĩa RAG nhanh và ổn định khi kho văn bản đào tạo tăng trưởng lớn.
