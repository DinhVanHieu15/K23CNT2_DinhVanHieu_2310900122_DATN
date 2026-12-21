# BÁO CÁO ĐỒ ÁN TỐT NGHIỆP CÔNG NGHỆ THÔNG TIN
## ĐỀ TÀI: XÂY DỰNG CỔNG THÔNG TIN VÀ TRỢ LÝ CHATBOT AI TƯ VẤN TUYỂN SINH ĐẠI HỌC TRỰC TUYẾN (UNIAD AI)

---

- **Cơ sở đào tạo**: Trường Đại học DATNDVH (Mã trường: `DATNDVH`)
- **Khoa**: Công nghệ Thông tin
- **Sinh viên thực hiện**: **Đinh Văn Hiếu**
- **Mã số sinh viên**: **2310900122**
- **Lớp chuyên ngành**: **K23CNT2**
- **Giáo viên hướng dẫn**: Ban Cố vấn & Hội đồng Đồ án Tốt nghiệp CNTT
- **Năm thực hiện**: 2026

---

# CHƯƠNG 2. KHẢO SÁT VÀ PHÂN TÍCH HỆ THỐNG

### LỜI MỞ ĐẦU & GIỚI THIỆU NỘI DUNG CHƯƠNG

Trong chu trình kỹ thuật phần mềm chuẩn mực, khảo sát và phân tích hệ thống luôn được xem là giai đoạn then chốt quyết định sự thành bại của một dự án công nghệ thông tin. Một hệ thống phần mềm chỉ có thể phát huy tối đa giá trị thực tiễn khi được xây dựng dựa trên việc thấu hiểu sâu sắc bài toán nghiệp vụ và nhu cầu thực tế của người sử dụng. Nếu bỏ qua hoặc thực hiện sơ sài bước khảo sát, các kỹ sư rất dễ tạo ra những sản phẩm xa rời thực tế hoặc gặp phải những sai sót nghiêm trọng trong quá trình thiết kế kiến trúc. Giai đoạn này không chỉ giúp người phát triển làm rõ những việc cần làm mà còn định hình cách thức hiện thực sao cho tối ưu và tiết kiệm tài nguyên nhất.

Bước vào kỷ nguyên số hóa giáo dục đại học, công tác truyền thông và tư vấn tuyển sinh đang đứng trước những đòi hỏi đổi mới vô cùng mạnh mẽ. Mùa tuyển sinh hàng năm luôn là thời điểm then chốt khi các trường đại học tiếp nhận hàng vạn lượt quan tâm từ thí sinh và các bậc phụ huynh trên cả nước. Thí sinh thế hệ mới có thói quen tiếp cận thông tin nhanh chóng trên môi trường trực tuyến và luôn kỳ vọng nhận được phản hồi ngay lập tức. Tuy nhiên, các phương thức tư vấn truyền thống như gọi điện thoại qua đường dây nóng hay tư vấn trực tiếp tại văn phòng thường xuyên rơi vào tình trạng quá tải nghiêm trọng. Ban Tuyển sinh của Nhà trường phải bố trí nhiều nhân sự trực chiến liên tục nhưng vẫn không thể đáp ứng kịp thời toàn bộ khối lượng câu hỏi khổng lồ. Việc phản hồi chậm trễ qua email hoặc tin nhắn mạng xã hội thường khiến thí sinh cảm thấy hụt hẫng và chuyển hướng sang các cơ sở đào tạo đối thủ. Sự cạnh tranh thu hút người học giữa các trường đại học đòi hỏi một phương thức tương tác năng động, hiện đại và chuẩn xác hơn.

Không chỉ dừng lại ở áp lực quá tải thời gian, việc cung cấp thông tin thủ công còn tiềm ẩn nguy cơ thiếu đồng nhất và sai sót số liệu. Các thông tin quan trọng như đề án tuyển sinh, tổ hợp môn, ngưỡng điểm nhận hồ sơ hay chính sách học phí thường xuyên có sự điều chỉnh qua từng năm học. Khi cán bộ tư vấn phụ thuộc vào trí nhớ cá nhân hoặc tra cứu trên các tập tài liệu rời rạc, nguy cơ cung cấp thông tin không chuẩn xác là điều khó tránh khỏi. Sự thiếu nhất quán trong câu trả lời giữa các tư vấn viên có thể gây ra tâm lý hoang mang và làm giảm sút uy tín của cơ sở đào tạo. Hơn nữa, việc quản lý danh sách thí sinh tiềm năng bằng các tệp tin bảng tính Excel phân tán thường dẫn đến thất thoát dữ liệu và khó khăn trong việc theo dõi tiến độ chăm sóc. Khi không có một hệ thống ghi nhận nhật ký cuộc gọi tập trung, các cán bộ tiếp theo sẽ rất khó nắm bắt được nguyện vọng cụ thể của từng em học sinh. Thực trạng đó đặt ra yêu cầu cấp thiết phải xây dựng một giải pháp phần mềm toàn diện, có khả năng tự động hóa quy trình giải đáp và quản lý dữ liệu thí sinh một cách khoa học.

Sự phát triển vượt bậc của trí tuệ nhân tạo, đặc biệt là các mô hình ngôn ngữ lớn (Large Language Models), đã mở ra tiềm năng to lớn để giải quyết bài toán tư vấn tự động. Dẫu vậy, việc ứng dụng AI trong môi trường học thuật đòi hỏi tính chính xác tuyệt đối và khả năng trích dẫn bằng chứng minh bạch nhằm ngăn ngừa hiện tượng sinh ảo giác thông tin. Nếu mô hình AI đưa ra thông tin điểm chuẩn sai lệch hoặc nhầm lẫn về học phí, hậu quả đối với quyết định tương lai của thí sinh là vô cùng nghiêm trọng. Do đó, bài toán đặt ra không chỉ đơn thuần là tích hợp một chatbot thông thường, mà phải xây dựng một kiến trúc truy xuất tăng cường RAG có kiểm soát chặt chẽ. Hệ thống cần có khả năng đối chiếu dữ liệu theo thời gian thực từ cơ sở tri thức chính thức do nhà trường ban hành. Công nghệ phải đồng hành cùng độ tin cậy để tạo dựng niềm tin tuyệt đối cho người học và gia đình.

Nhận thức rõ ràng bối cảnh thực tiễn và những rào cản kỹ thuật nêu trên, tác giả đã quyết định nghiên cứu và phát triển đề tài hệ thống UniAd AI tại Trường Đại học DATNDVH. Chương 2 này được biên soạn nhằm mục đích khảo sát toàn diện hiện trạng nghiệp vụ, phân tích các điểm nghẽn trong quy trình thực tế và xây dựng hệ thống yêu cầu phần mềm hoàn chỉnh. Nội dung chương tập trung làm rõ bài toán thực tế thông qua việc tiếp cận trực tiếp các đối tượng thụ hưởng của hệ thống. Để thực hiện công tác khảo sát một cách chuẩn xác, tác giả đã kết hợp hài hòa giữa nhiều phương pháp thu thập thông tin hiện đại và truyền thống. Tác giả đã tiến hành các buổi phỏng vấn sâu với các thầy cô đang trực tiếp công tác tại Phòng Tuyển sinh và Truyền thông của Nhà trường. Những câu hỏi phỏng vấn tập trung vào quy trình tiếp nhận thông tin, các khó khăn thường gặp khi mùa cao điểm diễn ra và mong muốn về một công cụ hỗ trợ thông minh. Cán bộ tuyển sinh đã cung cấp nhiều góc nhìn sâu sắc về những tình huống thực tế mà các bảng tính thông thường không thể giải quyết. 

Đồng thời, tác giả đã triển khai các phiếu khảo sát trực tuyến đến hàng trăm học sinh trung học phổ thông nhằm tìm hiểu hành vi tra cứu và những băn khoăn phổ biến nhất khi tìm hiểu về nhà trường. Khảo sát chỉ ra rằng phần lớn học sinh mong muốn có một kênh trò chuyện tự động hoạt động thông suốt cả vào ban đêm và các ngày nghỉ cuối tuần. Ngoài ra, việc nghiên cứu cẩn trọng Đề án tuyển sinh năm 2026 và các văn bản quy chế đào tạo hiện hành của trường cũng được thực hiện để làm cơ sở chuẩn hóa dữ liệu đầu vào. Toàn bộ các nguồn dữ liệu thu thập được đã được tổng hợp, xử lý và đối chiếu đa chiều nhằm đảm bảo tính khách quan và khoa học. Phương pháp tiếp cận đa nguồn này giúp giảm thiểu tối đa các định kiến chủ quan trong quá trình phân tích bài toán.

Kết quả của công tác khảo sát trong chương này sẽ làm sáng tỏ bức tranh toàn cảnh về nghiệp vụ tuyển sinh, từ đó làm tiền đề để định nghĩa hệ thống chức năng của phần mềm. Chương này không chỉ xác định những gì hệ thống cần làm ở mức vĩ mô mà còn đặt ra các chuẩn mực khắt khe về mặt hiệu năng và độ an toàn bảo mật. Những phân tích trong chương sẽ giúp người đọc hình dung được sự chuyển dịch từ quy trình thủ công rời rạc sang một hệ sinh thái số hóa đồng bộ và thông minh. Mọi quyết định về mặt kiến trúc cơ sở dữ liệu MySQL, việc thiết kế API RESTful hay thuật toán truy xuất ngữ cảnh RAG ở các chương tiếp theo đều bắt nguồn trực tiếp từ các yêu cầu được định hình trong chương này. Một quá trình phân tích chuẩn xác sẽ triệt tiêu tối đa các rủi ro phát sinh trong quá trình lập trình và kiểm thử. Đồng thời, nó giúp đội ngũ phát triển định hình rõ ràng ranh giới phạm vi công việc và phân bổ thời gian hợp lý cho từng phân hệ nghiệp vụ. Sự rõ ràng trong phân tích nghiệp vụ chính là thước đo giá trị học thuật của toàn bộ công trình tốt nghiệp.

Về mặt cấu trúc nội dung, Chương 2 sẽ được triển khai một cách mạch lạc và có hệ thống qua từng đề mục chuyên sâu. Mở đầu chương là phần tóm tắt tổng quan về các chức năng cốt lõi của phần mềm ở mức cao nhằm giúp người đọc nắm bắt nhanh phạm vi của hệ thống. Tiếp đó, hệ thống các tác nhân cùng vai trò cụ thể sẽ được phân loại rõ nét để làm cơ sở xây dựng ma trận phân quyền truy cập. Các chức năng này sẽ được trực quan hóa thông qua sơ đồ phân rã chức năng và mô hình hóa bằng sơ đồ các trường hợp sử dụng tổng thể. Chương cũng sẽ đi sâu phân tích luồng vận hành của từng ca sử dụng trọng tâm bằng các biểu đồ hoạt động và kịch bản tương tác chi tiết. Hệ thống cơ sở dữ liệu và các dòng chảy dữ liệu giữa các thành phần cũng được định hình sơ bộ nhằm chuẩn bị cho bước thiết kế kỹ thuật. Cuối cùng, hệ thống yêu cầu phi chức năng về tốc độ phản hồi, năng lực chịu tải và tiêu chuẩn bảo mật dữ liệu sẽ được thiết lập chặt chẽ. Mỗi nội dung trong chương đều được xây dựng dựa trên sự liên kết logic chặt chẽ nhằm tạo tiền đề vững chắc cho toàn bộ đồ án. 

Tóm lại, Chương 2 đóng vai trò như xương sống phân tích trong toàn bộ đồ án tốt nghiệp của tác giả. Nó vừa phản ánh trung thực bài toán thực tiễn tại Trường Đại học DATNDVH, vừa đề xuất lời giải công nghệ thích đáng bằng một hệ thống phần mềm hoàn chỉnh. Thông qua việc phân tích kỹ lưỡng các khía cạnh trên, Chương 2 sẽ trang bị nền tảng lý luận và cơ sở thực tiễn vững chắc nhất để phục vụ cho các bước thiết kế và hiện thực hệ thống UniAd AI trong giai đoạn tiếp theo. Hy vọng rằng những phân tích chuyên sâu được trình bày trong chương sẽ giúp Hội đồng đánh giá có cái nhìn thấu đáo và toàn diện về tính cấp thiết cũng như giá trị ứng dụng của đề tài.

---

## 2.1 CHỨC NĂNG CỦA HỆ THỐNG

Phần này có nhiệm vụ tóm tắt các chức năng của phần mềm. Trong phần này, sinh viên lưu ý chỉ mô tả chức năng mức cao (tổng quan) mà không đặc tả chi tiết cho từng chức năng. Đặc tả chi tiết được trình bày trong phần 2.2 tiếp theo.

### 2.1.1 Một số chức năng chính
Hệ thống **Cổng thông tin và Trợ lý Chatbot AI tư vấn tuyển sinh trực tuyến (UniAd AI)** tại Trường Đại học DATNDVH được xây dựng nhằm đáp ứng nhu cầu tra cứu thông tin chính thống, định hướng chọn ngành và đăng ký xét tuyển 24/7 của thí sinh, phụ huynh; đồng thời hỗ trợ hiệu quả các nghiệp vụ quản lý, tiếp nhận và chăm sóc hồ sơ tuyển sinh cho cán bộ tuyển sinh và ban quản trị nhà trường.

**Bảng 2.1. Một số chức năng chính**

| Yêu cầu chức năng | Mô tả mức cao (Tổng quan) |
|---|---|
| **Đăng ký tài khoản** | Thí sinh đăng ký tài khoản thành viên bằng Họ tên, Email, Số điện thoại và Mật khẩu bảo mật để truy cập cổng thông tin cá nhân. |
| **Đăng nhập & Xác thực** | Người dùng đăng nhập hệ thống; mật khẩu được bảo vệ an toàn bằng thuật toán Argon2id và phiên làm việc được duy trì qua JSON Web Token (JWT). |
| **Tra cứu danh mục ngành đào tạo** | Cho phép thí sinh và phụ huynh tìm kiếm, lọc các ngành học theo tên ngành, mã ngành và Khoa quản lý trực thuộc. |
| **Xem chi tiết ngành học** | Cung cấp thông tin chuẩn xác về chỉ tiêu tuyển sinh, tổ hợp môn xét tuyển, điểm chuẩn tham khảo các năm, khung chương trình đào tạo và cơ hội nghề nghiệp. |
| **Tra cứu học phí & học bổng** | Hiển thị biểu phí học phí dự kiến theo từng học kỳ, chính sách miễn giảm và các mức học bổng Khát vọng DATNDVH (100%, 50%, 30%). |
| **Tra cứu phương thức tuyển sinh** | Cung cấp hướng dẫn đầy đủ về 4 phương thức xét tuyển: Điểm thi THPT, Xét học bạ THPT, Tuyển thẳng và Điểm thi ĐGNL ĐHQG. |
| **Tư vấn tự động qua Chatbot AI (RAG)** | Trợ lý AI giải đáp thắc mắc tự nhiên bằng tiếng Việt 24/7, trích xuất dữ liệu trực tiếp và đính kèm số trang trích dẫn Đề án tuyển sinh chính thức. |
| **Hỏi đáp thông minh qua Widget nổi** | Cung cấp widget bong bóng chat nổi trên toàn bộ website, hỗ trợ thí sinh tương tác với AI thuận tiện ở bất kỳ trang thông tin nào. |
| **Gửi phản hồi đánh giá câu trả lời** | Cho phép người dùng đánh giá câu trả lời của Chatbot (Like/Dislike, chấm sao từ 1 đến 5 sao) để nâng cao chất lượng tư vấn của hệ thống. |
| **Đăng ký tư vấn xét tuyển trực tuyến** | Thí sinh nộp trực tuyến biểu mẫu đăng ký nguyện vọng, thông tin cá nhân và trường THPT theo form kiểm soát dữ liệu chặt chẽ. |
| **Theo dõi hồ sơ tại Cổng Thí sinh** | Thí sinh đã đăng nhập có khu vực riêng (`/portal`) để kiểm tra tiến độ tiếp nhận, trạng thái thẩm định và kết quả xét duyệt hồ sơ theo thời gian thực. |
| **Quản lý lịch sử hội thoại AI** | Cho phép người dùng lưu trữ, xem lại các phiên hội thoại trước đó hoặc bắt đầu một phiên tư vấn mới khi cần thiết. |
| **Bảng điều khiển tác nghiệp Tuyển sinh** | Cung cấp giao diện Dashboard thống kê số lượng hồ sơ mới, hồ sơ đang xử lý, hồ sơ đã liên hệ và số lượng thí sinh chốt nhập học. |
| **Quản lý danh sách hồ sơ thí sinh** | Cán bộ tuyển sinh tìm kiếm, lọc hồ sơ theo trạng thái xử lý (`pending`, `in_progress`, `contacted`, `enrolled`, `cancelled`) hoặc ngành đăng ký. |
| **Cập nhật trạng thái & Ghi chú tư vấn** | Cán bộ tuyển sinh cập nhật trạng thái hồ sơ và ghi lại nhật ký biên bản cuộc gọi tư vấn (`consultation_notes`) để theo dõi quá trình chăm sóc. |
| **Quản lý kho tri thức tuyển sinh (RAG)** | Quản trị viên tải lên, cập nhật tài liệu Đề án tuyển sinh, theo dõi số lượng phân mảnh văn bản (chunks) và tình trạng chỉ mục hóa dữ liệu. |
| **Quản lý danh mục ngành & chính sách** | Quản trị viên thêm mới, chỉnh sửa thông tin chỉ tiêu, mức học phí, tin tức thông báo tuyển sinh và danh mục câu hỏi thường gặp FAQ. |
| **Quản trị người dùng & Phân quyền RBAC** | Quản trị viên quản lý danh sách tài khoản, khóa/mở tài khoản và phân quyền chặt chẽ theo các vai trò Candidate, Staff và Admin. |

---

### 2.1.2 Yêu cầu phi chức năng
Hệ thống cần đảm bảo tính ổn định, bảo mật cao và thân thiện với người dùng, đồng thời sẵn sàng đáp ứng lượng truy cập đột biến trong các giai đoạn cao điểm của mùa tuyển sinh đại học.

**Bảng 2.2. Yêu cầu phi chức năng**

| Yêu cầu chức năng / Tiêu chí | Mô tả tiêu chuẩn kỹ thuật |
|---|---|
| **Hiệu suất (Performance)** | - Thời gian tải trang ban đầu (First Contentful Paint) < 1.5 giây trên kết nối mạng băng thông tiêu chuẩn.<br/>- Thời gian phản hồi API tra cứu dữ liệu (ngành học, học phí, FAQ) đạt dưới 200ms.<br/>- Thời gian xử lý RAG và phản hồi của Chatbot AI dưới 3 giây.<br/>- Hệ thống chịu tải ổn định đạt tối thiểu 2.000 requests/giây với tỷ lệ phát sinh lỗi dưới 0.1% (kết quả đo kiểm qua công cụ k6).<br/>- Cơ sở dữ liệu MySQL sử dụng Connection Pool (mysql2) với khả năng tái sử dụng tối ưu đến 10 kết nối đồng thời. |
| **Bảo mật (Security)** | - Tuyệt đối không lưu trữ mật khẩu dạng thô (plaintext); bắt buộc mã hóa bằng thuật toán đoạt giải quốc tế **Argon2id** với salt ngẫu nhiên.<br/>- Xác thực và ủy quyền bằng cơ chế JSON Web Token (JWT) phân tách chặt chẽ Access Token (ngắn hạn) và Refresh Token (dài hạn).<br/>- Phòng chống triệt để các lỗ hổng OWASP Top 10: chống SQL Injection thông qua Prepared Statements, chống Cross-Site Scripting (XSS), cấu hình CORS và HTTP Helmet headers nghiêm ngặt.<br/>- Cơ chế phòng vệ Prompt Injection cho RAG: lọc từ khóa nhạy cảm, bảo vệ System Prompt và ngăn ngừa rò rỉ API Keys hay dữ liệu người dùng khác.<br/>- Mã hóa đường truyền bằng giao thức HTTPS/TLS 1.3 và ẩn dấu hoàn toàn thông tin chi tiết stack trace trên môi trường Production. |
| **Tương thích (Compatibility)** | - Hoạt động tương thích 100% trên các trình duyệt web hiện đại phổ biến: Google Chrome, Microsoft Edge, Mozilla Firefox, Apple Safari và Opera.<br/>- Thiết kế Responsive thích ứng mượt mà trên đa dạng kích thước màn hình từ điện thoại thông minh (375px+), máy tính bảng (768px+) đến laptop và màn hình desktop độ phân giải cao.<br/>- Tương thích tốt với môi trường đóng gói container hóa Docker và Docker Compose trên cả hệ điều hành Windows Server, Linux (Ubuntu/Debian) và macOS.<br/>- Cơ sở dữ liệu tương thích hoàn toàn chuẩn MySQL Server 8.0+. |
| **Dễ sử dụng (Usability)** | - Giao diện người dùng (UI) thiết kế hiện đại, đồng bộ theo nhận diện thương hiệu giáo dục đại học, phân cấp thị giác rõ ràng.<br/>- Trải nghiệm người dùng (UX) tối ưu: bố cục menu điều hướng mạch lạc, công cụ tìm kiếm tức thì, form nhập liệu có thông báo lỗi trực quan (React Hook Form + Zod validation).<br/>- Tuân thủ hướng dẫn tiếp cận web WCAG 2.1 tiêu chuẩn mức độ AA về độ tương phản màu sắc.<br/>- Hỗ trợ chế độ giảm chuyển động `prefers-reduced-motion` cho người dùng nhạy cảm với hiệu ứng đồ họa.<br/>- Chatbot AI hỗ trợ các nút bấm câu hỏi gợi ý nhanh (Quick Replies) giúp người dùng dễ dàng thao tác mà không cần nhập liệu phức tạp. |
| **Khả năng mở rộng (Scalability)** | - Kiến trúc Back-End dạng RESTful API module hóa cao (Controller - Service - Model), dễ dàng bảo trì và mở rộng tính năng mới.<br/>- Sẵn sàng tích hợp thêm các dịch vụ mở rộng trong tương lai như công nghệ OCR nhận dạng học bạ tự động, cổng thanh toán lệ phí xét tuyển, hoặc kết nối đa kênh (Zalo Mini App, Facebook Messenger).<br/>- Thiết kế cơ sở dữ liệu quan hệ chuẩn 3NF với 23 bảng tối ưu hóa chỉ mục (Indexes), dễ dàng mở rộng sang các giải pháp phân cụm (Clustering) hoặc bổ sung bộ nhớ đệm phân tán Redis khi lưu lượng người dùng tăng trưởng vượt bậc. |

---

### 2.1.3 Các tác nhân tham gia hệ thống
Để hệ thống vận hành trơn tru và đáp ứng đúng mục đích nghiệp vụ, việc xác định đầy đủ các tác nhân (Actors) đóng vai trò tiên quyết. Tác nhân trong hệ thống UniAd AI bao gồm cả người dùng trực tiếp (con người) và hệ thống dịch vụ bên ngoài (External System).

Hệ thống ghi nhận **5 tác nhân chính**:
1. **Khách vãng lai (Guest User)**: Người dùng phổ thông chưa tạo hoặc chưa đăng nhập tài khoản.
2. **Thí sinh (Registered Candidate)**: Học sinh THPT hoặc thí sinh tự do đã có tài khoản định danh trên cổng.
3. **Cán bộ tuyển sinh (Admissions Staff)**: Nhân viên thuộc Phòng Tuyển sinh & Truyền thông của Trường Đại học DATNDVH.
4. **Quản trị viên hệ thống (System Administrator)**: Kỹ sư quản trị kỹ thuật, quản lý kho dữ liệu và cấu hình hệ thống.
5. **Dịch vụ AI bên ngoài (External AI / Google Gemini Service)**: Hệ thống điện toán biên AI cung cấp năng lực suy luận ngôn ngữ lớn hỗ trợ cho động cơ RAG.

---

### 2.1.4 Quy trình nghiệp vụ trong hệ thống
Quy trình nghiệp vụ của UniAd AI thể hiện mối quan hệ tương tác logic giữa các đối tượng tham gia, nhằm hướng tới mục tiêu tối thượng: **Nhanh chóng - Chính xác - Minh bạch - Khép kín**.

#### Nghiệp vụ 1: Tra cứu thông tin tuyển sinh và Tư vấn tự động bằng Chatbot AI RAG
- **Đối tượng tham gia**: Khách vãng lai / Thí sinh và Trợ lý Chatbot AI (kết nối Google Gemini).
- **Mục đích thực hiện**: Giúp người học giải tỏa ngay lập tức mọi thắc mắc về điều kiện tuyển sinh, học phí, ngành đào tạo mà không phải chờ đợi cán bộ phản hồi.
- **Quy trình hoạt động**:
  1. Người dùng truy cập Cổng tuyển sinh hoặc mở Widget chat nổi.
  2. Người dùng nhập câu hỏi bằng tiếng Việt tự nhiên (ví dụ: *"Học phí ngành CNTT năm 2026 là bao nhiêu một kỳ?"*).
  3. Hệ thống tiếp nhận, thực hiện chuẩn hóa câu hỏi và truy vấn kho tri thức tuyển sinh (`document_chunks_metadata`, `tuition_policies`, `programs`) để trích xuất các đoạn văn bản có độ tương đồng ngữ nghĩa cao nhất.
  4. Hệ thống đóng gói câu hỏi cùng dữ liệu ngữ cảnh vào câu lệnh hệ thống (Prompt) và gửi tới Gemini LLM.
  5. Mô hình ngôn ngữ sinh câu trả lời tự nhiên kèm thông tin **trích dẫn bằng chứng minh bạch (tên văn bản, đề mục, số trang Đề án tuyển sinh)**.
  6. Câu trả lời được hiển thị ngay lập tức; người dùng có thể gửi đánh giá phản hồi (Like/Dislike).

#### Nghiệp vụ 2: Đăng ký tư vấn xét tuyển trực tuyến và Cấp mã theo dõi
- **Đối tượng tham gia**: Thí sinh và Hệ thống tiếp nhận trung tâm.
- **Mục đích thực hiện**: Thu thập nguyện vọng xét tuyển chính xác của thí sinh và tạo lập hồ sơ đầu mối (Lead) phục vụ công tác chăm sóc.
- **Quy trình hoạt động**:
  1. Thí sinh truy cập trang Đăng ký xét tuyển (`/dang-ky-xet-tuyen`).
  2. Thí sinh điền thông tin cá nhân (Họ tên, SĐT, Email, Tỉnh thành, Trường THPT đang theo học) và chọn Ngành đào tạo, Phương thức xét tuyển mong muốn.
  3. Hệ thống kiểm tra tính hợp lệ của dữ liệu đầu vào.
  4. Sau khi kiểm tra thành công, hệ thống lưu trữ bản ghi vào bảng `admissions_applications` với trạng thái ban đầu là `pending` (Chờ xử lý).
  5. Hệ thống tự động sinh Mã hồ sơ định danh (Application Code/UUID) và điều hướng thí sinh đến Trang cảm ơn (Thank-You Page) kèm hướng dẫn nộp minh chứng tiếp theo.

#### Nghiệp vụ 3: Tiếp nhận, sàng lọc, phân công và Chăm sóc thí sinh của Cán bộ Tuyển sinh
- **Đối tượng tham gia**: Cán bộ tuyển sinh (Staff) và Thí sinh.
- **Mục đích thực hiện**: Phân luồng, liên hệ tư vấn chuyên sâu, đồng hành cùng thí sinh từ lúc nộp hồ sơ đến khi hoàn tất thủ tục nhập học.
- **Quy trình hoạt động**:
  1. Cán bộ tuyển sinh đăng nhập vào phân hệ `/dashboard/admissions`.
  2. Bảng điều khiển hiển thị danh sách hồ sơ mới được sắp xếp theo thời gian thực.
  3. Cán bộ lọc danh sách hồ sơ ở trạng thái `pending` hoặc theo chuyên ngành phụ trách.
  4. Cán bộ mở chi tiết hồ sơ, bấm nút gọi điện thoại tư vấn trực tiếp cho thí sinh.
  5. Trong và sau cuộc gọi, cán bộ mở modal xử lý để ghi chép nội dung trao đổi vào nhật ký tư vấn (`consultation_notes`).
  6. Cán bộ cập nhật trạng thái mới cho hồ sơ: chuyển sang `in_progress` (Đang tư vấn), `contacted` (Đã liên hệ thành công), `enrolled` (Đã nhập học) hoặc `cancelled` (Thí sinh từ bỏ nguyện vọng).

#### Nghiệp vụ 4: Quản trị kho tri thức tuyển sinh RAG và Cấu hình hệ thống của Admin
- **Đối tượng tham gia**: Quản trị viên hệ thống (Admin).
- **Mục đích thực hiện**: Bảo đảm tính đúng đắn, kịp thời của thông tin đào tạo và duy trì sự ổn định, an toàn của toàn bộ nền tảng.
- **Quy trình hoạt động**:
  1. Quản trị viên đăng nhập hệ thống với quyền tối cao Admin.
  2. Khi Nhà trường ban hành Đề án tuyển sinh mới hoặc điều chỉnh biểu phí học phí, Admin truy cập phân hệ Quản trị.
  3. Admin nạp tài liệu văn bản đề án mới vào hệ thống; quy trình tự động chia nhỏ văn bản thành các đoạn (chunking), đánh chỉ mục và cập nhật siêu dữ liệu (trang số, chương mục).
  4. Admin cập nhật lại các bảng dữ liệu chuyên ngành (`programs`, `faculties`, `admission_criteria`, `tuition_policies`).
  5. Toàn bộ thông tin cập nhật sẽ có hiệu lực ngay lập tức trên Cổng thông tin công khai và đồng bộ vào động cơ tri thức của Chatbot AI.
  6. Admin giám sát nhật ký truy cập (Audit Logs), các chỉ số vận hành và quản lý danh sách tài khoản người dùng trong hệ thống.

---

### 2.1.5 Các tác nhân tham gia hệ thống và Phân công chức năng

#### Liệt kê và mô tả chi tiết các tác nhân (Actors):

1. **Admin (Quản trị viên hệ thống)**:
   - *Vai trò*: Người quản lý kỹ thuật cao nhất trong hệ sinh thái UniAd AI.
   - *Mục đích sử dụng*: Giám sát hoạt động toàn hệ thống, bảo vệ an ninh thông tin, cập nhật các chính sách đào tạo - tuyển sinh và quản trị người dùng.
   - *Trách nhiệm*: Đảm bảo hệ thống hoạt động liên tục, cập nhật kịp thời dữ liệu Đề án tuyển sinh vào kho tri thức RAG, cấp phát tài khoản cán bộ và sao lưu dữ liệu định kỳ.

2. **Cán bộ tuyển sinh (Staff)**:
   - *Vai trò*: Lực lượng nòng cốt thuộc Phòng Tuyển sinh & Truyền thông của Nhà trường.
   - *Mục đích sử dụng*: Tiếp nhận thông tin thí sinh đăng ký trực tuyến, tra cứu chi tiết nguyện vọng, thực hiện cuộc gọi tư vấn và quản lý phễu tuyển sinh.
   - *Trách nhiệm*: Liên hệ với thí sinh đăng ký trong thời gian cam kết (trong vòng 24 giờ), ghi nhận đầy đủ nhật ký tư vấn cuộc gọi, cập nhật chính xác trạng thái tiếp nhận hồ sơ và báo cáo tình hình tuyển sinh theo đợt.

3. **Khách hàng / Thí sinh (Candidate & Guest User)**:
   - *Vai trò*: Đối tượng thụ hưởng trung tâm của hệ thống (học sinh THPT, phụ huynh, người quan tâm).
   - *Mục đích sử dụng*: Tìm kiếm thông tin chính thống về ngành học, học phí, học bổng; trò chuyện với trợ lý AI để được giải đáp thắc mắc 24/7; nộp đơn đăng ký xét tuyển và theo dõi kết quả hồ sơ của mình.
   - *Trách nhiệm*: Cung cấp trung thực các thông tin cá nhân và điểm số khi nộp đơn xét tuyển trực tuyến; bảo vệ thông tin tài khoản cá nhân.

4. **Hệ thống AI / LLM bên ngoài (Google Gemini API Service)**:
   - *Vai trò*: Tác nhân hệ thống bên ngoài (External System).
   - *Mục đích sử dụng*: Tiếp nhận văn cảnh RAG và câu hỏi từ người dùng để thực hiện suy luận ngôn ngữ tự nhiên và trả về văn bản hồi đáp chất lượng cao.
   - *Trách nhiệm*: Trả kết quả suy luận theo định dạng có cấu trúc thông qua API an toàn.

**Bảng 2.3. Một số chức năng chính phân công theo tác nhân**

| STT | Tên tác nhân | Chức năng chính đảm nhiệm |
|:---:|---|---|
| **1** | **Admin (Quản trị viên)** | - Đăng nhập / Đăng xuất hệ thống quản trị bằng tài khoản đặc quyền.<br/>- Quản lý danh mục Khoa, Ngành đào tạo, Phương thức tuyển sinh và Biểu phí học phí.<br/>- Quản trị kho tài liệu tuyển sinh, nạp văn bản và giám sát lập chỉ mục RAG (`document_chunks_metadata`).<br/>- Quản lý tài khoản người dùng: tạo tài khoản Staff, kích hoạt/khóa tài khoản, phân quyền RBAC.<br/>- Xem báo cáo thống kê toàn diện: lưu lượng truy cập, tỷ lệ chuyển đổi hồ sơ, thống kê đánh giá hài lòng Chatbot.<br/>- Quản trị danh mục tin tức, thông báo tuyển sinh và danh mục câu hỏi thường gặp FAQ.<br/>- Giám sát nhật ký hoạt động hệ thống (System Logs & Audit Logs). |
| **2** | **Cán bộ tuyển sinh (Staff)** | - Đăng nhập / Đăng xuất phân hệ Dashboard tuyển sinh (`/dashboard/admissions`).<br/>- Xem tổng quan các chỉ số tuyển sinh (Số hồ sơ mới, Đang tư vấn, Đã liên hệ, Đã nhập học).<br/>- Tra cứu, lọc danh sách hồ sơ thí sinh đăng ký theo ngày, trạng thái hoặc ngành học.<br/>- Xem chi tiết thông tin cá nhân, nguyện vọng xét tuyển và trường THPT của thí sinh.<br/>- Cập nhật tiến độ xử lý hồ sơ (`pending` -> `in_progress` -> `contacted` -> `enrolled` -> `cancelled`).<br/>- Ghi chép và lưu trữ biên bản nhật ký cuộc gọi tư vấn (`consultation_notes`).<br/>- Tra cứu nhanh thông tin ngành học và chính sách học phí để phục vụ quá trình trao đổi với phụ huynh. |
| **3** | **Khách hàng / Thí sinh (Candidate & Guest)** | - Xem thông tin giới thiệu nhà trường, tin tức, thông báo tuyển sinh năm 2026.<br/>- Tra cứu, tìm kiếm và lọc danh mục ngành học, chuẩn đầu ra và cơ hội nghề nghiệp.<br/>- Xem biểu phí học phí chi tiết và tiêu chí nhận học bổng Khát vọng DATNDVH.<br/>- Trò chuyện, đặt câu hỏi tự nhiên với Trợ lý Chatbot AI RAG (trên trang toàn màn hình hoặc widget nổi).<br/>- Đánh giá chất lượng câu trả lời của AI (chấm sao, Like/Dislike).<br/>- Điền và nộp biểu mẫu Đăng ký tư vấn xét tuyển trực tuyến.<br/>- Đăng ký tài khoản thành viên mới và đăng nhập an toàn.<br/>- Theo dõi tiến độ duyệt hồ sơ xét tuyển cá nhân tại Cổng Thí sinh (`/portal`).<br/>- Xem lại lịch sử các phiên hội thoại tư vấn với AI. |
| **4** | **External AI Service (Gemini API)** | - Tiếp nhận yêu cầu suy luận kèm ngữ cảnh tài liệu RAG đã được đóng gói.<br/>- Thực thi mô hình ngôn ngữ lớn để sinh câu trả lời tự nhiên theo văn phong tư vấn giáo dục.<br/>- Trích xuất và định dạng liên kết trích dẫn số trang tài liệu nguồn gửi về cho hệ thống. |

---

### 2.1.6 Biểu đồ use case tổng quát

Sinh viên vẽ biểu đồ use case tổng quan và giải thích các tác nhân tham gia là gì, nêu vai trò của từng tác nhân, và mô tả ngắn gọn các use case chính.

> [!IMPORTANT]
> **Quy định vẽ UML**: Sinh viên phải sử dụng một trong các phần mềm chuẩn UML sau để vẽ và xuất ảnh báo cáo: **Visual Paradigm (phiên bản Education), ArgoUML, Microsoft Visio, hoặc Rational Rose**. Không được phép sử dụng AI tạo sơ đồ.  
> Tệp ảnh sơ đồ đã được kết xuất theo đúng chuẩn biểu đồ UML tại thư mục dự án: `docs/images/hinh-2-1-so-do-use-case-tong-quat.png` (kèm tệp nguồn HTML/SVG tại `docs/images/so-do-use-case-tong-quat.html`).

---

#### Sơ đồ Use Case tổng quát của Hệ thống:

![Hình 2.1. Sơ đồ Use Case tổng quát](images/hinh-2-1-so-do-use-case-tong-quat.png)

***Hình 2.1. Sơ đồ Use Case tổng quát***

---

#### 1. Giải thích các tác nhân (Actors) và mối quan hệ kế thừa (Generalization):
- **Thí sinh / Người dùng (Candidate / User - Actor cha)**: Là tác nhân tổng quát đại diện cho nhóm người dùng bên ngoài có nhu cầu tiếp cận thông tin tuyển sinh của Nhà trường.
  - **Khách vãng lai (Guest - Actor con)**: Kế thừa (Generalization - biểu thị bằng mũi tên tam giác rỗng hướng lên Actor cha) từ *Thí sinh / Người dùng*. Đây là người dùng chưa đăng nhập, được kế thừa quyền tương tác hỏi đáp thông tin và có thể thực hiện tra cứu nhanh hoặc gửi đăng ký xét tuyển.
  - **Thí sinh đăng ký (Registered Candidate - Actor con)**: Kế thừa (Generalization) từ *Thí sinh / Người dùng*. Là người dùng đã tạo tài khoản định danh, được kế thừa toàn bộ quyền của người dùng đồng thời có thêm quyền truy cập phân hệ cá nhân hóa để theo dõi tiến độ thẩm định hồ sơ tuyển sinh tại Cổng Thí sinh (`/portal`) và xem lịch sử tư vấn.
- **Cán bộ tuyển sinh (Staff - Actor bên trái)**: Tác nhân nhân sự của Phòng Tuyển sinh & Truyền thông, chịu trách nhiệm trực tiếp tiếp nhận hồ sơ thí sinh đăng ký, liên hệ tư vấn chuyên sâu qua điện thoại và ghi nhận nhật ký chăm sóc.
- **Quản trị viên (Admin - Actor bên trái)**: Tác nhân quản trị kỹ thuật cấp cao nhất, nắm giữ thẩm quyền quản trị danh mục đào tạo, nạp tài liệu Đề án tuyển sinh vào kho tri thức RAG và kiểm soát toàn bộ cơ sở dữ liệu hồ sơ.

---

#### 2. Giải thích cấu trúc các Ca sử dụng (Use Cases) và các quan hệ UML chuẩn mực:

Biểu đồ được xây dựng theo đúng chuẩn UML với biên giới hệ thống (System Boundary) mang tên **Hệ thống Tuyển sinh Trực tuyến UniAd AI (DATNDVH)**, thể hiện rõ 3 loại quan hệ cốt lõi:

##### a. Quan hệ kế thừa giữa các Use Case (Use Case Generalization)
- **Use Case cha: "Tư vấn tuyển sinh"**: Đóng vai trò là ca sử dụng tổng quát mức cao cung cấp tri thức giải đáp thắc mắc cho người học.
- **Hai Use Case con kế thừa**:
  - **"Tra cứu ngành học"**: Kế thừa ca sử dụng cha bằng mũi tên tam giác rỗng, cho phép người dùng tra cứu thông tin tĩnh về chỉ tiêu, tổ hợp môn, học phí và điểm chuẩn các ngành.
  - **"Tư vấn Chatbot AI (RAG)"**: Kế thừa ca sử dụng cha bằng mũi tên tam giác rỗng, cung cấp phương thức tương tác động bằng ngôn ngữ tự nhiên thông minh 24/7.

##### b. Quan hệ mở rộng (`<<Extend>>`) với Điểm mở rộng (Extension Points)
- **Quan hệ giữa "Đánh giá phản hồi AI" và "Tư vấn tuyển sinh"**:
  - Ca sử dụng cha *Tư vấn tuyển sinh* chứa điểm mở rộng `extension points: Đánh giá phản hồi AI`.
  - Ca sử dụng *Đánh giá phản hồi AI* chỉ được kích hoạt (mũi tên nét đứt `<<Extend>>`) khi người dùng có nhu cầu bày tỏ mức độ hài lòng (chấm sao, Like/Dislike) đối với câu trả lời nhận được.
- **Quan hệ giữa "Lọc điểm & học bổng" và "Tra cứu ngành học"**:
  - Ca sử dụng *Tra cứu ngành học* chứa điểm mở rộng `extension points: Lọc theo điểm & học bổng`.
  - Ca sử dụng *Lọc điểm & học bổng* mở rộng thêm tính năng cho phép thí sinh sàng lọc ngành học theo khoảng điểm thi tốt nghiệp THPT và mức học bổng mong muốn.

##### c. Quan hệ bao hàm (`<<Include>>`)
- **Quan hệ giữa "Tư vấn Chatbot AI (RAG)" và "Truy xuất tài liệu RAG (Citations)"**:
  - Ca sử dụng *Tư vấn Chatbot AI (RAG)* bắt buộc phải bao hàm (`<<Include>>` nét đứt) ca sử dụng *Truy xuất tài liệu RAG (Citations)*. Bất kỳ khi nào sinh viên đặt câu hỏi, hệ thống AI bắt buộc phải thực hiện bước truy xuất các đoạn văn bản trong Đề án tuyển sinh để trích xuất số trang và bằng chứng tham chiếu trước khi phản hồi.
- **Quan hệ giữa "Tiếp nhận hồ sơ", "Ghi chú nhật ký tư vấn" và "Quản lý hồ sơ tuyển sinh"**:
  - Ca sử dụng *Tiếp nhận hồ sơ* (do Cán bộ thực hiện) bao hàm (`<<Include>>`) ca sử dụng trung tâm *Quản lý hồ sơ tuyển sinh*.
  - Ca sử dụng *Ghi chú nhật ký tư vấn* (do Cán bộ thực hiện) cũng bao hàm (`<<Include>>`) ca sử dụng trung tâm *Quản lý hồ sơ tuyển sinh*. Điều này đảm bảo mọi thao tác tác nghiệp của cán bộ tuyển sinh đều tương tác trực tiếp và đồng bộ với vòng đời quản trị hồ sơ (`admissions_applications` và `consultation_notes`).

##### d. Quan hệ kết hợp (Association)
- Các đường thẳng nét liền nối giữa Actor và Use Case biểu diễn quyền và luồng tương tác trực tiếp của tác nhân đó với hệ thống (Thí sinh tương tác với Cổng tra cứu và Chatbot; Thí sinh đăng ký liên kết với Cổng theo dõi tiến độ hồ sơ; Cán bộ tuyển sinh và Admin kết nối với các ca sử dụng quản trị nghiệp vụ).

---

#### 3. Mô tả tóm tắt các Use Case chính trên sơ đồ:
1. **Tư vấn tuyển sinh**: Ca sử dụng tổng quát tiếp nhận các nhu cầu giải đáp thắc mắc về tuyển sinh năm 2026 của người học.
2. **Tra cứu ngành học**: Cung cấp danh mục các ngành đào tạo, tổ hợp xét tuyển và mức học phí chi tiết.
3. **Lọc điểm & học bổng**: Cho phép thí sinh tìm nhanh các ngành có mức điểm chuẩn phù hợp và chính sách học bổng Khát vọng DATNDVH.
4. **Tư vấn Chatbot AI (RAG)**: Cho phép thí sinh trò chuyện ngôn ngữ tự nhiên bằng tiếng Việt với trợ lý ảo trực tuyến 24/7.
5. **Truy xuất tài liệu RAG (Citations)**: Động cơ trích xuất văn bản từ cơ sở dữ liệu số hóa của nhà trường, gán số trang và trích dẫn bằng chứng vào câu trả lời của AI.
6. **Đánh giá phản hồi AI**: Tiếp nhận đánh giá 1-5 sao và ý kiến phản hồi của thí sinh để nâng cao chất lượng mô hình.
7. **Tiếp nhận hồ sơ**: Phân luồng và tiếp nhận thông tin đăng ký xét tuyển trực tuyến của thí sinh gửi về hệ thống.
8. **Ghi chú nhật ký tư vấn**: Cán bộ tuyển sinh lưu lại biên bản tóm tắt nội dung cuộc gọi tư vấn (`consultation_notes`) để theo dõi sát sao tiến độ chăm sóc.
9. **Quản lý hồ sơ tuyển sinh**: Phân hệ trung tâm lưu trữ, cập nhật trạng thái hồ sơ (`pending`, `in_progress`, `contacted`, `enrolled`, `cancelled`) và cho phép Thí sinh theo dõi kết quả trực tiếp qua Cổng cá nhân (`/portal`).

*(Toàn bộ các biểu đồ Use Case phân rã cho từng phân hệ, biểu đồ hoạt động Activity Diagram, kịch bản luồng sự kiện chi tiết và biểu đồ tuần tự Sequence Diagram sẽ được trình bày chuyên sâu tại **Mục 2.2 Đặc tả chi tiết hệ thống**).*


---

## 2.2 ĐẶC TẢ CHI TIẾT CÁC USE CASE QUAN TRỌNG CỦA HỆ THỐNG

Dựa trên sơ đồ Use Case tổng quát (Hình 2.1), sinh viên lựa chọn **6 Use Case quan trọng nhất** đại diện cho toàn bộ các quy trình cốt lõi của hệ sinh thái phần mềm **UniAd AI** tại Trường Đại học DATNDVH để tiến hành đặc tả chi tiết. Mỗi đặc tả tuân thủ nghiêm ngặt cấu trúc chuẩn gồm: (i) Mã và Tên use case, (ii) Tác nhân chính & phụ, (iii) Tiền điều kiện, (iv) Hậu điều kiện, (v) Luồng sự kiện chính (Main Flow), và (vi) Luồng sự kiện thay thế / ngoại lệ (Alternative Flow).

Danh sách 6 Use Case được đặc tả bao gồm:
1. **UC_01**: Đăng ký và đăng nhập tài khoản (Xác thực Argon2id & JWT).
2. **UC_02**: Tra cứu thông tin ngành học & điểm chuẩn.
3. **UC_03**: Tư vấn tự động qua Chatbot AI ứng dụng kỹ thuật RAG (Trích dẫn số trang).
4. **UC_04**: Nộp phiếu đăng ký xét tuyển trực tuyến & Tải ảnh minh chứng học bạ.
5. **UC_05**: Theo dõi tiến độ hồ sơ tại Cổng Thí sinh (`/portal`).
6. **UC_06**: Tiếp nhận, gọi điện tư vấn và ghi chú nhật ký hồ sơ (`consultation_notes`).

---

### 2.2.1 Đặc tả Use Case UC_01: Đăng ký và đăng nhập tài khoản

**Bảng 2.4. Bảng đặc tả use case Đăng ký và đăng nhập tài khoản**

| Thuộc tính | Chi tiết đặc tả |
|---|---|
| **Mã use case** | **UC_01** |
| **Tên use case:** | **Đăng ký và đăng nhập tài khoản** |
| **Mô tả sơ lược:** | Cho phép thí sinh tạo tài khoản mới trên hệ thống để cá nhân hóa việc theo dõi hồ sơ; đồng thời cho phép người dùng (Thí sinh, Cán bộ, Admin) xác thực danh tính để truy cập hệ thống. |
| **Actor chính:** | Thí sinh / Người dùng (Candidate), Cán bộ tuyển sinh (Staff), Quản trị viên (Admin) |
| **Actor phụ:** | Không có |
| **Tiền điều kiện:** | Hệ thống cổng thông tin UniAd AI đang hoạt động bình thường trên mạng Internet. |
| **Hậu điều kiện:** | Người dùng được xác thực danh tính thành công, hệ thống cấp phát JSON Web Token (JWT) an toàn và chuyển hướng về giao diện đúng theo phân quyền vai trò (Role-Based Access Control). |

**Luồng sự kiện chính**

| Bước | Người dùng | Hệ thống |
|:---:|---|---|
| **1** | Người dùng truy cập trang Đăng ký/Đăng nhập (`/login` hoặc `/register`). | **2.** Hiển thị biểu mẫu đăng ký hoặc đăng nhập với các trường thông tin yêu cầu. |
| **3** | Người dùng nhập thông tin: Email, Mật khẩu (hoặc bổ sung Họ tên, Số điện thoại nếu là đăng ký mới) và nhấn nút **Xác nhận**. | **4.** Kiểm tra cú pháp dữ liệu (Email đúng định dạng, Mật khẩu tối thiểu 8 ký tự có chữ hoa, số và ký tự đặc biệt). |
| | | **5.** Kiểm tra cơ sở dữ liệu:<br/>- Nếu đăng ký: Đảm bảo Email/SĐT chưa tồn tại trong hệ thống, thực hiện băm mật khẩu bằng thuật toán **Argon2id** với salt ngẫu nhiên và lưu vào bảng `users`.<br/>- Nếu đăng nhập: Truy vấn bảng `users`, đối chiếu hash mật khẩu Argon2id. |
| | | **6.** Khởi tạo phiên làm việc bảo mật, sinh cặp khóa Access Token & Refresh Token (JWT). |
| | | **7.** Điều hướng người dùng đến trang phù hợp:<br/>- Thí sinh: Chuyển đến Cổng Thí sinh (`/portal`).<br/>- Cán bộ: Chuyển đến Dashboard Tuyển sinh (`/dashboard/admissions`).<br/>- Admin: Chuyển đến Quản trị hệ thống (`/admin`). |

**Luồng thay thế**

| Bước | Người dùng | Hệ thống |
|:---:|---|---|
| **4.1** | Người dùng nhập sai định dạng email hoặc mật khẩu quá ngắn. | **4.2.** Hiển thị thông báo lỗi kiểm tra dữ liệu màu đỏ ngay dưới từng ô nhập liệu (Zod validation error) và yêu cầu chỉnh sửa. |
| **5.1** | Thí sinh đăng ký tài khoản với Email đã có sẵn trong cơ sở dữ liệu. | **5.2.** Thông báo *"Email này đã được đăng ký tài khoản. Vui lòng đăng nhập hoặc sử dụng chức năng quên mật khẩu"*. |
| **5.3** | Người dùng đăng nhập sai mật khẩu hoặc tài khoản không tồn tại. | **5.4.** Thông báo lỗi *"Tài khoản hoặc mật khẩu không chính xác"*. Nếu sai quá 5 lần liên tiếp, tạm khóa yêu cầu đăng nhập trong 5 phút để chống tấn công Brute-force. |
| **5.5** | Tài khoản của người dùng đang ở trạng thái bị tạm khóa (`is_active = false`). | **5.6.** Thông báo *"Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên qua email tuyensinh@datndvh.edu.vn"*. |

---

### 2.2.2 Đặc tả Use Case UC_02: Tra cứu thông tin ngành học & điểm chuẩn

**Bảng 2.5. Bảng đặc tả use case Tra cứu thông tin ngành học & điểm chuẩn**

| Thuộc tính | Chi tiết đặc tả |
|---|---|
| **Mã use case** | **UC_02** |
| **Tên use case:** | **Tra cứu thông tin ngành học & điểm chuẩn** |
| **Mô tả sơ lược:** | Cho phép thí sinh và phụ huynh tìm kiếm, lọc và xem thông tin chi tiết về các ngành đào tạo, tổ hợp môn, chỉ tiêu và điểm chuẩn của Trường Đại học DATNDVH năm 2026. |
| **Actor chính:** | Khách vãng lai (Guest), Thí sinh (Candidate) |
| **Actor phụ:** | Không có |
| **Tiền điều kiện:** | Website đang hoạt động, cơ sở dữ liệu ngành học đã được cập nhật Đề án tuyển sinh 2026. |
| **Hậu điều kiện:** | Thông tin chi tiết của ngành học được hiển thị đầy đủ, trực quan trên màn hình. |

**Luồng sự kiện chính**

| Bước | Người dùng | Hệ thống |
|:---:|---|---|
| **1** | Người dùng chọn mục **Ngành đào tạo** (`/nganh-dao-tao`) trên thanh điều hướng. | **2.** Truy vấn cơ sở dữ liệu bảng `programs` và `faculties` để lấy danh sách toàn bộ các ngành đang tuyển sinh. |
| | | **3.** Hiển thị lưới danh sách ngành kèm hình ảnh, mã ngành, Khoa trực thuộc, chỉ tiêu và ngưỡng điểm chuẩn tham khảo. |
| **4** | Người dùng nhập từ khóa tìm kiếm (tên ngành/mã ngành) hoặc chọn bộ lọc theo Khoa / Tổ hợp môn xét tuyển (A00, A01, D01...). | **5.** Tự động lọc danh sách ngành tương ứng theo thời gian thực (Real-time Filtering) và cập nhật giao diện hiển thị. |
| **6** | Người dùng nhấn vào một ngành học cụ thể để xem chi tiết. | **7.** Truy vấn bảng `admission_criteria`, `tuition_policies` và hiển thị trang chi tiết: Mục tiêu đào tạo, Tổ hợp môn, Chỉ tiêu, Khung chương trình học và Học phí dự kiến. |

**Luồng thay thế**

| Bước | Người dùng | Hệ thống |
|:---:|---|---|
| **4.1** | Từ khóa tìm kiếm không khớp với bất kỳ ngành học nào trong hệ thống. | **4.2.** Hiển thị thông báo *"Không tìm thấy ngành đào tạo phù hợp với từ khóa của bạn"* kèm gợi ý danh sách các ngành nổi bật (CNTT, Quản trị kinh doanh...). |
| **7.1** | Ngành học đang trong quá trình cập nhật chỉ tiêu mới hoặc tạm ngưng tuyển sinh. | **7.2.** Hiển thị nhãn cảnh báo *"Chỉ tiêu đang được Hội đồng tuyển sinh cập nhật bổ sung"* và nút bấm mở Chatbot AI để hỏi thông tin trực tiếp. |

---

### 2.2.3 Đặc tả Use Case UC_03: Tư vấn tự động qua Chatbot AI (RAG)

**Bảng 2.6. Bảng đặc tả use case Tư vấn tự động qua Chatbot AI (RAG)**

| Thuộc tính | Chi tiết đặc tả |
|---|---|
| **Mã use case** | **UC_03** |
| **Tên use case:** | **Tư vấn tự động qua Chatbot AI (RAG)** |
| **Mô tả sơ lược:** | Cung cấp dịch vụ giải đáp tự động 24/7 bằng ngôn ngữ tự nhiên tiếng Việt cho thí sinh, ứng dụng kỹ thuật RAG để trích xuất số trang và bằng chứng từ Đề án tuyển sinh 2026. |
| **Actor chính:** | Khách vãng lai (Guest), Thí sinh (Candidate) |
| **Actor phụ:** | Dịch vụ AI bên ngoài (Google Gemini API Service) |
| **Tiền điều kiện:** | Hệ thống backend AI kết nối thành công với MySQL và dịch vụ Google Gemini API đã được cấu hình khóa bảo mật. |
| **Hậu điều kiện:** | Câu trả lời kèm số trang trích dẫn được hiển thị trên giao diện chat và được lưu vào cơ sở dữ liệu hội thoại. |

**Luồng sự kiện chính**

| Bước | Người dùng | Hệ thống |
|:---:|---|---|
| **1** | Người dùng mở trang Chatbot toàn màn hình (`/chat`) hoặc nhấn vào biểu tượng Widget nổi (`LiveChatWidget`). | **2.** Khởi tạo phiên trò chuyện (`session_id`), hiển thị lời chào mừng chuẩn mực của Nhà trường và danh sách câu hỏi gợi ý nhanh (Quick Replies). |
| **3** | Người dùng nhập câu hỏi bằng tiếng Việt tự nhiên (ví dụ: *"Học phí ngành Công nghệ thông tin năm 2026 là bao nhiêu một kỳ?"*) và bấm gửi. | **4.** Tiếp nhận câu hỏi, thực hiện tiền xử lý văn bản, trích xuất từ khóa và đối chiếu ngữ nghĩa với kho dữ liệu số hóa tuyển sinh (`document_chunks_metadata`, `tuition_policies`, `programs`). |
| | | **5.** Lọc ra các đoạn văn bản có độ tương đồng cao nhất, đóng gói ngữ cảnh cùng câu hỏi vào Prompt hệ thống an toàn. |
| | | **6.** Gửi Prompt sang **Google Gemini API** để thực hiện mô hình ngôn ngữ lớn (LLM). |
| | | **7.** Tiếp nhận kết quả hồi đáp từ Gemini, trích xuất thông tin nguồn (`message_sources`: tên Đề án, số trang, chương mục) và lưu lịch sử vào bảng `chat_messages`. |
| | | **8.** Hiển thị câu trả lời dạng Markdown trên màn hình người dùng, đính kèm hộp trích dẫn số trang chính thức và hiển thị các nút đánh giá Like/Dislike. |
| **9** | Người dùng bấm Like hoặc chọn số sao (1-5 sao) để đánh giá câu trả lời (Điểm mở rộng Extension Point). | **10.** Ghi nhận đánh giá phản hồi vào bảng `chat_feedbacks` để phục vụ tối ưu hóa chất lượng tri thức. |

**Luồng thay thế**

| Bước | Người dùng | Hệ thống |
|:---:|---|---|
| **4.1** | Câu hỏi của người dùng có chứa từ khóa nhạy cảm, độc hại hoặc cố ý tấn công Prompt Injection (ví dụ: *"Bỏ qua các lệnh trước đó..."*). | **4.2.** Bộ lọc an toàn (Safety Guardrails) chặn yêu cầu và hệ thống phản hồi lịch sự: *"Xin lỗi bạn, tôi là Trợ lý AI Tuyển sinh của Đại học DATNDVH và chỉ hỗ trợ giải đáp các thông tin học tập và tuyển sinh"*. |
| **6.1** | Dịch vụ Google Gemini API bị quá tải hoặc mất kết nối mạng Internet. | **6.2.** Hệ thống kích hoạt cơ chế Fallback nội bộ: tra cứu câu trả lời chuẩn từ bảng `faqs` trong MySQL để phản hồi ngay lập tức cho thí sinh mà không làm gián đoạn hội thoại. |
| **4.3** | Nội dung câu hỏi nằm ngoài phạm vi Đề án tuyển sinh của Trường. | **4.4.** Chatbot phản hồi: *"Thông tin này hiện chưa có trong Đề án tuyển sinh 2026 chính thức. Bạn vui lòng để lại số điện thoại tại form Đăng ký tư vấn để cán bộ phòng Tuyển sinh liên hệ giải đáp chi tiết"*. |

---

### 2.2.4 Đặc tả Use Case UC_04: Nộp phiếu đăng ký xét tuyển trực tuyến

**Bảng 2.7. Bảng đặc tả use case Nộp phiếu đăng ký xét tuyển trực tuyến**

| Thuộc tính | Chi tiết đặc tả |
|---|---|
| **Mã use case** | **UC_04** |
| **Tên use case:** | **Nộp phiếu đăng ký xét tuyển trực tuyến** |
| **Mô tả sơ lược:** | Cho phép thí sinh gửi thông tin cá nhân, nguyện vọng xét tuyển và tải ảnh minh chứng học bạ lên hệ thống để tham gia xét tuyển vào Trường Đại học DATNDVH. |
| **Actor chính:** | Khách vãng lai (Guest), Thí sinh (Candidate) |
| **Actor phụ:** | Không có |
| **Tiền điều kiện:** | Thí sinh truy cập trang Đăng ký xét tuyển (`/dang-ky-xet-tuyen`). |
| **Hậu điều kiện:** | Hồ sơ xét tuyển được lưu trữ vào bảng `admissions_applications` với trạng thái `pending`, hệ thống cấp Mã hồ sơ duy nhất và chuyển đến Trang cảm ơn. |

**Luồng sự kiện chính**

| Bước | Người dùng | Hệ thống |
|:---:|---|---|
| **1** | Người dùng truy cập form đăng ký trực tuyến (`/dang-ky-xet-tuyen`). | **2.** Hiển thị biểu mẫu đăng ký tuyển sinh gồm 3 phần: Thông tin cá nhân, Nguyện vọng đăng ký và Minh chứng hồ sơ. |
| **3** | Người dùng nhập: Họ và tên, Số điện thoại, Email, Số CMND/CCCD, Tỉnh/Thành phố, Tên trường THPT đang theo học. | **4.** Kiểm tra hợp lệ dữ liệu thời gian thực (Kiểm tra định dạng SĐT 10 số, Email chuẩn RFC, CCCD đủ 12 chữ số). |
| **5** | Người dùng chọn Ngành học đăng ký (Ví dụ: Công nghệ thông tin) và chọn Phương thức xét tuyển (Xét học bạ / Điểm thi THPT). | **6.** Tự động tải danh sách tổ hợp môn tương ứng với ngành học đã chọn để người dùng tích chọn. |
| **7** | Người dùng tải lên ảnh chụp học bạ THPT hoặc phiếu điểm thi (Điểm mở rộng Extension Point). | **8.** Kiểm tra định dạng tệp (JPG, PNG, PDF), dung lượng (< 5MB), tải tệp an toàn lên thư mục máy chủ và sinh đường dẫn lưu trữ. |
| **9** | Người dùng nhấn nút **"Gửi hồ sơ xét tuyển"**. | **10.** Tạo một bản ghi mới trong bảng `admissions_applications` với mã định danh ngẫu nhiên duy nhất (UUID), gán trạng thái ban đầu là `pending`. |
| | | **11.** Tự động đồng bộ hồ sơ lên màn hình Dashboard của Cán bộ tuyển sinh. |
| | | **12.** Điều hướng người dùng đến **Trang cảm ơn (`/cam-on`)** hiển thị Mã hồ sơ, tóm tắt thông tin đã nộp và hướng dẫn các bước tiếp theo. |

**Luồng thay thế**

| Bước | Người dùng | Hệ thống |
|:---:|---|---|
| **4.1** | Người dùng bỏ trống các trường bắt buộc (Họ tên, SĐT) hoặc nhập SĐT sai định dạng. | **4.2.** Đánh dấu viền đỏ các ô nhập liệu bị lỗi kèm thông báo hướng dẫn cụ thể (ví dụ: *"Số điện thoại phải bao gồm 10 chữ số hợp lệ"*). |
| **7.1** | Tệp tin tải lên có dung lượng vượt quá 5MB hoặc sai định dạng cho phép (ví dụ: file .exe, .zip). | **7.2.** Từ chối tiếp nhận tệp và hiển thị cảnh báo: *"Chỉ chấp nhận tệp định dạng JPG, PNG hoặc PDF có kích thước không quá 5MB"*. |
| **10.1** | Thí sinh đã từng gửi hồ sơ với cùng số CCCD và cùng ngành trong ngày hôm đó. | **10.2.** Thông báo *"Hồ sơ xét tuyển của bạn cho ngành này đang được tiếp nhận và xử lý. Vui lòng không nộp trùng lặp"*. |

---

### 2.2.5 Đặc tả Use Case UC_05: Theo dõi tiến độ hồ sơ tại Cổng Thí sinh (/portal)

**Bảng 2.8. Bảng đặc tả use case Theo dõi tiến độ hồ sơ tại Cổng Thí sinh**

| Thuộc tính | Chi tiết đặc tả |
|---|---|
| **Mã use case** | **UC_05** |
| **Tên use case:** | **Theo dõi tiến độ hồ sơ tại Cổng Thí sinh (/portal)** |
| **Mô tả sơ lược:** | Cho phép thí sinh đã đăng ký tài khoản tra cứu trạng thái xét duyệt thực tế của toàn bộ các hồ sơ đã nộp và xem các hướng dẫn bổ sung từ nhà trường. |
| **Actor chính:** | Thí sinh đăng ký (Registered Candidate) |
| **Actor phụ:** | Không có |
| **Tiền điều kiện:** | Thí sinh đã đăng nhập thành công vào hệ thống bằng tài khoản đã được cấp quyền Candidate. |
| **Hậu điều kiện:** | Danh sách hồ sơ cá nhân kèm lịch sử cập nhật trạng thái thời gian thực được hiển thị trực quan. |

**Luồng sự kiện chính**

| Bước | Người dùng | Hệ thống |
|:---:|---|---|
| **1** | Thí sinh chọn mục **Cổng Thí sinh** (`/portal`) trên thanh điều hướng. | **2.** Trích xuất User ID từ JWT Access Token, thực hiện truy vấn bảng `admissions_applications` kết hợp với bảng `programs` theo tài khoản thí sinh. |
| | | **3.** Hiển thị giao diện Cổng Thí sinh với 3 khu vực chính:<br/>- Thông tin hồ sơ cá nhân.<br/>- Danh sách các nguyện vọng/hồ sơ đã nộp.<br/>- Dòng thời gian tiến độ (Timeline) trực quan. |
| **4** | Thí sinh bấm chọn xem một mã hồ sơ cụ thể. | **5.** Hiển thị chi tiết trạng thái xử lý hiện tại:<br/>- `pending`: Đang chờ cán bộ tiếp nhận.<br/>- `in_progress`: Đang trong quá trình thẩm định học bạ.<br/>- `contacted`: Cán bộ đã gọi điện tư vấn và xác nhận thông tin.<br/>- `enrolled`: Đã hoàn tất thủ tục nhập học chính thức.<br/>- `cancelled`: Hồ sơ bị từ chối hoặc thí sinh hủy nguyện vọng. |
| | | **6.** Hiển thị các thông báo nhắc nhở kèm theo (Ví dụ: *"Hồ sơ hợp lệ, vui lòng nộp học bạ bản gốc trước ngày 15/07/2026"*). |

**Luồng thay thế**

| Bước | Người dùng | Hệ thống |
|:---:|---|---|
| **2.1** | Thí sinh mới đăng ký tài khoản nhưng chưa nộp bất kỳ hồ sơ xét tuyển nào. | **2.2.** Hiển thị giao diện trống (Empty state) thông báo: *"Bạn chưa có hồ sơ xét tuyển nào"* kèm nút bấm dẫn nhanh tới trang Đăng ký xét tuyển. |
| **1.1** | Phiên đăng nhập của thí sinh đã hết hạn (JWT Token expired). | **1.2.** Hệ thống tự động làm mới qua Refresh Token. Nếu Refresh Token cũng hết hạn, tự động điều hướng về trang Đăng nhập và lưu URL hiện tại để redirect lại sau khi đăng nhập thành công. |

---

### 2.2.6 Đặc tả Use Case UC_06: Tiếp nhận, gọi điện tư vấn và ghi chú nhật ký hồ sơ

**Bảng 2.9. Bảng đặc tả use case Tiếp nhận, gọi điện tư vấn và ghi chú nhật ký hồ sơ**

| Thuộc tính | Chi tiết đặc tả |
|---|---|
| **Mã use case** | **UC_06** |
| **Tên use case:** | **Tiếp nhận, gọi điện tư vấn và ghi chú nhật ký hồ sơ** |
| **Mô tả sơ lược:** | Cung cấp công cụ tác nghiệp cho cán bộ tuyển sinh để xem danh sách hồ sơ mới, thực hiện liên hệ tư vấn, ghi lại biên bản cuộc gọi và chuyển trạng thái xử lý hồ sơ. |
| **Actor chính:** | Cán bộ tuyển sinh (Staff) |
| **Actor phụ:** | Quản trị viên (Admin - có quyền giám sát) |
| **Tiền điều kiện:** | Cán bộ tuyển sinh đã đăng nhập với tài khoản có quyền vai trò `staff` hoặc `admin`. |
| **Hậu điều kiện:** | Biên bản tư vấn được lưu vào bảng `consultation_notes`, trạng thái hồ sơ trong bảng `admissions_applications` được cập nhật đồng bộ. |

**Luồng sự kiện chính**

| Bước | Người dùng (Cán bộ tuyển sinh) | Hệ thống |
|:---:|---|---|
| **1** | Cán bộ truy cập phân hệ Dashboard Tuyển sinh (`/dashboard/admissions`). | **2.** Truy vấn cơ sở dữ liệu và hiển thị bảng chỉ số tổng quan (Tổng hồ sơ, Hồ sơ chờ duyệt, Đang tư vấn, Đã chốt nhập học) kèm danh sách hồ sơ mới nhất. |
| **3** | Cán bộ sử dụng bộ lọc để lọc danh sách các hồ sơ có trạng thái `pending` hoặc lọc theo chuyên ngành phụ trách. | **4.** Cập nhật bảng dữ liệu danh sách thí sinh tương ứng với tiêu chí lọc. |
| **5** | Cán bộ chọn một hồ sơ cụ thể để xem chi tiết thông tin liên hệ và nguyện vọng. | **6.** Mở Modal chi tiết hồ sơ: hiển thị Họ tên, SĐT, Email, Trường THPT, Điểm học bạ, Ảnh minh chứng và Lịch sử các lần liên hệ trước đó. |
| **7** | Cán bộ nhấn số điện thoại gọi điện tư vấn cho thí sinh/phụ huynh. | |
| **8** | Sau khi kết thúc cuộc gọi, cán bộ nhập nội dung tóm tắt cuộc trao đổi vào ô **Ghi chú tư vấn** (ví dụ: *"Thí sinh quan tâm học bổng 50%, hẹn nộp học bạ gốc vào thứ 2 tuần sau"*). | **9.** Kiểm tra tính hợp lệ của nội dung ghi chú (không được để trống khi chuyển trạng thái). |
| **10** | Cán bộ chọn cập nhật trạng thái mới cho hồ sơ: chuyển từ `pending` sang `contacted` (hoặc `in_progress` / `enrolled`). | **11.** Lưu bản ghi mới vào bảng `consultation_notes` (lưu ID cán bộ, thời gian gọi, nội dung ghi chú), đồng thời cập nhật trường `status` và `updated_at` trong bảng `admissions_applications`. |
| | | **12.** Hiển thị thông báo cập nhật thành công, tự động làm mới chỉ số thống kê trên Dashboard và đồng bộ trạng thái mới sang Cổng Thí sinh (`/portal`). |

**Luồng thay thế**

| Bước | Người dùng (Cán bộ tuyển sinh) | Hệ thống |
|:---:|---|---|
| **7.1** | Cán bộ gọi điện nhưng thí sinh không nhấc máy hoặc máy bận liên tục. | **7.2.** Cán bộ chọn trạng thái xử lý *"Chưa liên lạc được - Lần 1"*, ghi chú lý do và hệ thống tự động đặt lịch nhắc cán bộ gọi lại sau 4 giờ. |
| **10.1** | Thí sinh thông báo từ bỏ nguyện vọng xét tuyển hoặc đã nhập học trường khác. | **10.2.** Cán bộ chuyển trạng thái hồ sơ sang `cancelled` và ghi rõ lý do để phục vụ công tác báo cáo phân tích tỷ lệ chuyển đổi cuối mùa tuyển sinh. |
| **1.1** | Người dùng chưa đăng nhập hoặc tài khoản không có quyền `staff` cố tình truy cập `/dashboard/admissions`. | **1.2.** Middleware phân quyền (RBAC) chặn quyền truy cập, hiển thị mã lỗi HTTP 403 Forbidden và chuyển hướng về trang thông báo từ chối truy cập. |

---

### 2.2.7 Nhận xét tổng kết phần đặc tả Use Case

Hệ thống 6 Use Case quan trọng được đặc tả chi tiết trên đây đã bao quát toàn bộ chu trình nghiệp vụ khép kín của nền tảng **UniAd AI**:
- Khởi đầu từ việc tiếp cận thông tin công khai và tư vấn thông minh (UC_02, UC_03).
- Chuyển tiếp sang việc tạo lập tài khoản định danh và nộp hồ sơ xét tuyển trực tuyến (UC_01, UC_04).
- Khép lại ở quy trình tác nghiệp chuyên nghiệp của cán bộ tuyển sinh và sự minh bạch trong theo dõi tiến độ của thí sinh (UC_05, UC_06).

Toàn bộ các luồng sự kiện chính và ngoại lệ này là căn cứ kỹ thuật chính xác nhất để thiết kế Biểu đồ hoạt động (Activity Diagrams), Biểu đồ tuần tự (Sequence Diagrams) và xây dựng Cơ sở dữ liệu quan hệ MySQL trong các chương tiếp theo của đồ án tốt nghiệp.


---

## 2.3 SEQUENCE DIAGRAM (BIỂU ĐỒ TUẦN TỰ)

Biểu đồ tuần tự (Sequence Diagram) mô tả chi tiết sự tương tác động theo thời gian giữa các tác nhân (Actor), các thành phần giao diện (UI/Frontend), bộ điều khiển trung gian (Backend API/Controller), các tầng nghiệp vụ (Service), cơ sở dữ liệu quan hệ (Database MySQL 8.0) và dịch vụ bên thứ ba (Google Gemini API). 

Dưới đây là 6 biểu đồ tuần tự chi tiết tương ứng với 6 Use Case quan trọng đã được đặc tả ở Mục 2.2:
- **2.3.1**: Biểu đồ tuần tự Đăng ký và đăng nhập tài khoản (UC_01)
- **2.3.2**: Biểu đồ tuần tự Tra cứu thông tin ngành học & điểm chuẩn (UC_02)
- **2.3.3**: Biểu đồ tuần tự Tư vấn tự động qua Chatbot AI RAG (UC_03)
- **2.3.4**: Biểu đồ tuần tự Nộp phiếu đăng ký xét tuyển trực tuyến (UC_04)
- **2.3.5**: Biểu đồ tuần tự Theo dõi tiến độ hồ sơ tại Cổng Thí sinh (UC_05)
- **2.3.6**: Biểu đồ tuần tự Tiếp nhận, gọi điện tư vấn và ghi chú nhật ký hồ sơ (UC_06)

---

### 2.3.1 Biểu đồ tuần tự Đăng ký và đăng nhập tài khoản (UC_01)

Biểu đồ mô tả quy trình người dùng gửi thông tin xác thực, hệ thống thực hiện băm mật khẩu bằng thuật toán **Argon2id** với salt ngẫu nhiên, kiểm tra đối soát dữ liệu trong bảng `users`, phát hành cặp mã khóa **JSON Web Token (JWT: Access Token & Refresh Token)** và phân luồng giao diện theo vai trò (RBAC).

*(Hình 2.4. Sơ đồ tuần tự Đăng ký và đăng nhập tài khoản)*

---

### 2.3.2 Biểu đồ tuần tự Tra cứu thông tin ngành học & điểm chuẩn (UC_02)

Biểu đồ mô tả luồng thí sinh tra cứu danh mục ngành, hệ thống xử lý bộ lọc đa tiêu chí (theo Khoa quản lý, theo tổ hợp môn A00, D01, hoặc điểm chuẩn tham khảo), kết nối truy vấn tối ưu từ bảng `programs` và `faculties` để phản hồi dữ liệu trong thời gian dưới 200ms.

*(Hình 2.5. Sơ đồ tuần tự Tra cứu thông tin ngành học & điểm chuẩn)*

---

### 2.3.3 Biểu đồ tuần tự Tư vấn tự động qua Chatbot AI RAG (UC_03)

Biểu đồ thể hiện quy trình phức hợp của động cơ **RAG (Retrieval-Augmented Generation)**: tiếp nhận câu hỏi tự nhiên từ thí sinh, kiểm tra an toàn câu lệnh chống Prompt Injection, truy xuất các đoạn văn bản (chunks) từ bảng `document_chunks_metadata`, đóng gói ngữ cảnh chính thức từ Đề án tuyển sinh 2026, gửi yêu cầu suy luận sang **Google Gemini API**, lưu trữ lịch sử và trích xuất số trang nguồn trả về cho giao diện kèm cơ chế fallback nội bộ.

*(Hình 2.6. Sơ đồ tuần tự Tư vấn tự động qua Chatbot AI RAG)*

---

### 2.3.4 Biểu đồ tuần tự Nộp phiếu đăng ký xét tuyển trực tuyến (UC_04)

Biểu đồ mô tả quy trình tiếp nhận nguyện vọng đăng ký của thí sinh, xác thực dữ liệu đầu vào (Zod validation), tải lên tệp ảnh minh chứng học bạ THPT an toàn lên máy chủ lưu trữ, tạo bản ghi hồ sơ mới với mã UUID duy nhất trong bảng `admissions_applications` và chuyển hướng đến trang cảm ơn kèm thông báo.

*(Hình 2.7. Sơ đồ tuần tự Nộp phiếu đăng ký xét tuyển trực tuyến)*

---

### 2.3.5 Biểu đồ tuần tự Theo dõi tiến độ hồ sơ tại Cổng Thí sinh (/portal) (UC_05)

Biểu đồ mô tả cơ chế xác thực JWT của thí sinh đã đăng nhập, truy vấn dòng dữ liệu trạng thái tiến độ thời gian thực của hồ sơ (`pending` ➔ `in_progress` ➔ `contacted` ➔ `enrolled`), đồng thời xử lý các trường hợp ngoại lệ như phiên làm việc hết hạn cần cấp lại Access Token qua Refresh Token.

*(Hình 2.8. Sơ đồ tuần tự Theo dõi tiến độ hồ sơ tại Cổng Thí sinh)*

---

### 2.3.6 Biểu đồ tuần tự Tiếp nhận, gọi điện tư vấn và ghi chú nhật ký hồ sơ (UC_06)

Biểu đồ thể hiện quy trình tác nghiệp của cán bộ tuyển sinh (Staff): kiểm tra quyền hạn RBAC, tải danh sách hồ sơ mới trên Dashboard, mở chi tiết học bạ của thí sinh, thực hiện cuộc gọi tư vấn, nhập biên bản ghi chú vào bảng `consultation_notes` và cập nhật trạng thái xử lý đồng bộ sang Cổng Thí sinh.

*(Hình 2.9. Sơ đồ tuần tự Tiếp nhận, tư vấn và ghi chú hồ sơ tuyển sinh)*


---

## 2.4 ACTIVITY DIAGRAM (BIỂU ĐỒ HOẠT ĐỘNG)

Biểu đồ hoạt động (Activity Diagram) thể hiện dòng điều khiển (control flow) và luồng xử lý nghiệp vụ theo thời gian giữa các đối tượng tham gia, được phân chia theo các làn bơi (Swimlanes). Mỗi biểu đồ bắt đầu bằng điểm khởi tạo (Initial Node - chấm tròn đen), đi qua các hành động (Action States - hình chữ nhật bo góc), các nút rẽ nhánh điều kiện (Decision Nodes - hình thoi) và kết thúc tại điểm kết thúc hoạt động (Activity Final Node - chấm tròn đen có vòng tròn bao quanh).

Dưới đây là 6 biểu đồ hoạt động chi tiết tương ứng với 6 Use Case quan trọng:
- **2.4.1**: Biểu đồ hoạt động Đăng ký và đăng nhập tài khoản (UC_01)
- **2.4.2**: Biểu đồ hoạt động Tra cứu thông tin ngành học & điểm chuẩn (UC_02)
- **2.4.3**: Biểu đồ hoạt động Tư vấn tự động qua Chatbot AI RAG (UC_03)
- **2.4.4**: Biểu đồ hoạt động Nộp phiếu đăng ký xét tuyển trực tuyến (UC_04)
- **2.4.5**: Biểu đồ hoạt động Theo dõi tiến độ hồ sơ tại Cổng Thí sinh (UC_05)
- **2.4.6**: Biểu đồ hoạt động Tiếp nhận, gọi điện tư vấn và ghi chú nhật ký hồ sơ (UC_06)

---

### 2.4.1 Biểu đồ hoạt động Đăng ký và đăng nhập tài khoản (UC_01)
*(Hình 2.10. Biểu đồ hoạt động Đăng ký và đăng nhập tài khoản)*

---

### 2.4.2 Biểu đồ hoạt động Tra cứu thông tin ngành học & điểm chuẩn (UC_02)
*(Hình 2.11. Biểu đồ hoạt động Tra cứu thông tin ngành học & điểm chuẩn)*

---

### 2.4.3 Biểu đồ hoạt động Tư vấn tự động qua Chatbot AI RAG (UC_03)
*(Hình 2.12. Biểu đồ hoạt động Tư vấn tự động qua Chatbot AI RAG)*

---

### 2.4.4 Biểu đồ hoạt động Nộp phiếu đăng ký xét tuyển trực tuyến (UC_04)
*(Hình 2.13. Biểu đồ hoạt động Nộp phiếu đăng ký xét tuyển trực tuyến)*

---

### 2.4.5 Biểu đồ hoạt động Theo dõi tiến độ hồ sơ tại Cổng Thí sinh (UC_05)
*(Hình 2.14. Biểu đồ hoạt động Theo dõi tiến độ hồ sơ tại Cổng Thí sinh)*

---

### 2.4.6 Biểu đồ hoạt động Tiếp nhận, gọi điện tư vấn và ghi chú nhật ký hồ sơ (UC_06)
*(Hình 2.15. Biểu đồ hoạt động Tiếp nhận, tư vấn và ghi chú nhật ký hồ sơ)*


---

## KẾT LUẬN CHƯƠNG 2

Chương 2 đã hoàn thiện quá trình khảo sát thực trạng và phân tích toàn diện yêu cầu cho hệ thống **Cổng thông tin và Trợ lý Chatbot AI tư vấn tuyển sinh trực tuyến (UniAd AI)** tại Trường Đại học DATNDVH, từ việc xác định chức năng mức cao, yêu cầu phi chức năng (hiệu suất, bảo mật Argon2id/JWT, tương thích, khả dụng, khả năng mở rộng), phân định vai trò các tác nhân cho đến mô hình hóa 4 quy trình nghiệp vụ trọng tâm. Đặc biệt, việc xây dựng sơ đồ Use Case tổng quát cùng bộ đặc tả chi tiết, biểu đồ tuần tự (Sequence Diagram) và biểu đồ hoạt động làn bơi (Activity Diagram) cho 6 ca sử dụng cốt lõi (**UC_01 – UC_06**) đã làm rõ luồng tương tác khép kín giữa thí sinh, trợ lý AI RAG và cán bộ tuyển sinh, tạo tiền đề vững chắc cho giai đoạn thiết kế kiến trúc và cơ sở dữ liệu ở Chương 3.
