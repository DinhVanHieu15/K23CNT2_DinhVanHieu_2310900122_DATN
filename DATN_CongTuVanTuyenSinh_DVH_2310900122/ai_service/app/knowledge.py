from langchain_core.documents import Document
from typing import List

ADMISSIONS_DOCUMENTS: List[Document] = [
    Document(
        page_content=(
            "Trường Đại học Nguyễn Trãi (Mã trường: NTU). Tên tiếng Anh: Nguyen Trai University. "
            "Địa chỉ: Số 28A Lê Trọng Tấn, Hà Đông, Hà Nội. "
            "Hotline tư vấn tuyển sinh: 098.192.4302 - 097.489.1001 - 024.3555.8995. "
            "Website tuyển sinh chính thức: https://daihocnguyentrai.edu.vn/tuyen-sinh/ "
            "Phạm vi tuyển sinh: Tuyển sinh trên phạm vi toàn quốc và quốc tế đối với thí sinh tốt nghiệp THPT hoặc tương đương. "
            "Trường đào tạo theo mô hình Đại học ứng dụng, tăng cường thực hành và kết nối việc làm với các doanh nghiệp trong và ngoài nước."
        ),
        metadata={
            "doc": "Đề án tuyển sinh Trường Đại học Nguyễn Trãi (Mã trường: NTU)",
            "section": "Mục 1: Thông tin chung & Mã trường NTU",
            "page": 1,
            "category": "overview"
        }
    ),
    Document(
        page_content=(
            "Đại học Nguyễn Trãi (NTU) áp dụng 6 phương thức xét tuyển đại học chính quy: "
            "1. Phương thức 1 (PT1): Xét tuyển dựa theo kết quả kỳ thi tốt nghiệp THPT. "
            "2. Phương thức 2 (PT2): Xét tuyển dựa trên kết quả học tập bậc THPT (Xét học bạ). "
            "Điều kiện xét học bạ: Tổng điểm trung bình cả năm lớp 12 (hoặc tổng điểm 3 học kỳ: HK1, HK2 lớp 11 và HK1 lớp 12) theo tổ hợp môn đạt từ 18.0 điểm trở lên. "
            "3. Phương thức 3 (PT3): Xét tuyển thẳng theo quy chế tuyển sinh của Bộ Giáo dục và Đào tạo. "
            "4. Phương thức 4 (PT4): Xét tuyển thẳng theo Đề án tuyển sinh riêng của Trường Đại học Nguyễn Trãi (Học sinh trường THPT chuyên, học sinh giỏi 3 năm THPT, hoặc có chứng chỉ IELTS từ 5.5 trở lên). "
            "5. Phương thức 5 (PT5): Xét tuyển kết hợp kết quả thi tốt nghiệp THPT với điểm thi năng khiếu (Vẽ mỹ thuật, Vẽ hình họa cho ngành Kiến trúc, Thiết kế). "
            "6. Phương thức 6 (PT6): Xét tuyển kết hợp kết quả học bạ THPT với điểm thi năng khiếu."
        ),
        metadata={
            "doc": "Đề án tuyển sinh Trường Đại học Nguyễn Trãi (Mã trường: NTU)",
            "section": "Mục 2: Các phương thức xét tuyển chính quy",
            "page": 2,
            "category": "admission_methods"
        }
    ),
    Document(
        page_content=(
            "Danh mục ngành đào tạo, mã ngành và tổ hợp môn xét tuyển tại Đại học Nguyễn Trãi (NTU): "
            "- Công nghệ thông tin (Mã ngành: 7480201) - Tổ hợp: A00 (Toán, Lý, Hóa), A01 (Toán, Lý, Anh), D01 (Toán, Văn, Anh), D07 (Toán, Hóa, Anh). "
            "- Kỹ thuật Phần mềm (Mã ngành: 7480103) - Tổ hợp: A00, A01, D01, C01. "
            "- Trí tuệ Nhân tạo & Khoa học Dữ liệu (Mã ngành: 7480109) - Tổ hợp: A00, A01, D01, D07. "
            "- Thiết kế đồ họa (Mã ngành: 7210403) - Tổ hợp: H00 (Văn, Vẽ 1, Vẽ 2), V00 (Toán, Lý, Vẽ), D01, A00. "
            "- Kiến trúc (Mã ngành: 7580101) - Tổ hợp: V00, V01, H00, A00. "
            "- Thiết kế nội thất (Mã ngành: 7580108) - Tổ hợp: H00, V00, D01, A00. "
            "- Quản trị kinh doanh (Mã ngành: 7340101) - Tổ hợp: A00, A01, D01, C00. "
            "- Quan hệ công chúng / Truyền thông (Mã ngành: 7320108) - Tổ hợp: D01, C00, D14, D15. "
            "- Marketing & Kinh tế số (Mã ngành: 7340115) - Tổ hợp: A00, A01, D01, D07. "
            "- Kế toán - Tài chính ngân hàng (Mã ngành: 7340301) - Tổ hợp: A00, A01, D01, C00. "
            "- Ngôn ngữ Hàn Quốc (Mã ngành: 7220210) - Tổ hợp: D01, D14, D15, C00. "
            "- Ngôn ngữ Anh (Mã ngành: 7220201) - Tổ hợp: D01, D14, D15, A01. "
            "- Ngôn ngữ Nhật (Mã ngành: 7220209) - Tổ hợp: D01, D14, D15, C00. "
            "- Ngôn ngữ Trung Quốc (Mã ngành: 7220204) - Tổ hợp: D01, D14, D15, C00."
        ),
        metadata={
            "doc": "Đề án tuyển sinh Trường Đại học Nguyễn Trãi (Mã trường: NTU)",
            "section": "Mục 3: Danh mục ngành học & Tổ hợp môn",
            "page": 3,
            "category": "majors"
        }
    ),
    Document(
        page_content=(
            "Mức điểm chuẩn trúng tuyển tham khảo của Trường Đại học Nguyễn Trãi (NTU): "
            "1. Theo phương thức xét điểm thi tốt nghiệp THPT: Điểm chuẩn dao động từ 15.00 đến 17.70 điểm tùy theo từng ngành. "
            "- Ngành Quan hệ công chúng: khoảng 17.00 - 17.70 điểm. "
            "- Ngành Công nghệ thông tin: khoảng 16.00 - 17.00 điểm. "
            "- Ngành Thiết kế đồ họa: khoảng 15.60 - 16.50 điểm. "
            "- Ngành Quản trị kinh doanh, Marketing: khoảng 15.50 - 16.50 điểm. "
            "- Khối ngành Ngôn ngữ (Hàn Quốc, Anh, Nhật, Trung): khoảng 15.00 - 16.00 điểm. "
            "- Ngành Kiến trúc, Thiết kế nội thất: từ 15.00 điểm trở lên. "
            "2. Theo phương thức xét học bạ THPT: Điểm chuẩn nhận hồ sơ từ 18.00 điểm trở lên cho tổng điểm 3 môn trong tổ hợp xét tuyển."
        ),
        metadata={
            "doc": "Đề án tuyển sinh Trường Đại học Nguyễn Trãi (Mã trường: NTU)",
            "section": "Mục 4: Điểm chuẩn trúng tuyển qua các năm",
            "page": 4,
            "category": "benchmark_scores"
        }
    ),
    Document(
        page_content=(
            "Mức học phí đào tạo tại Trường Đại học Nguyễn Trãi (NTU): "
            "- Khối ngành Kinh tế, Quản trị, Ngôn ngữ (Quản trị kinh doanh, Marketing, Quan hệ công chúng, Ngôn ngữ Anh, Hàn, Nhật, Trung Quốc): "
            "Dao động từ 20.000.000 đến 25.000.000 VNĐ / năm học (khoảng 10.000.000 - 12.500.000 VNĐ / học kỳ). "
            "- Khối ngành Kỹ thuật, Công nghệ thông tin, Kiến trúc, Thiết kế đồ họa: "
            "Dao động từ 28.000.000 đến 35.000.000 VNĐ / năm học (khoảng 14.000.000 - 17.500.000 VNĐ / học kỳ). "
            "Mức học phí được công khai minh bạch, nhà trường hỗ trợ chia nhỏ các đợt đóng học phí để giảm tải gánh nặng kinh tế cho phụ huynh và sinh viên."
        ),
        metadata={
            "doc": "Đề án tuyển sinh Trường Đại học Nguyễn Trãi (Mã trường: NTU)",
            "section": "Mục 5: Biểu phí & Chính sách tài chính",
            "page": 5,
            "category": "tuition"
        }
    ),
    Document(
        page_content=(
            "Chính sách Học bổng tuyển sinh tại Trường Đại học Nguyễn Trãi: "
            "1. Học bổng Tài năng Trẻ: Dành cho thí sinh đạt từ 24.0 điểm thi tốt nghiệp THPT trở lên hoặc có chứng chỉ tiếng Anh quốc tế IELTS từ 6.5 trở lên. "
            "2. Học bổng Tiếp sức đến trường: Hỗ trợ 30% đến 50% học phí học kỳ đầu dành cho học sinh giỏi 3 năm THPT. "
            "3. Học bổng Khuyến khích Nhập học sớm: Giảm trừ học phí trực tiếp cho các thí sinh đăng ký xét tuyển sớm và hoàn thành thủ tục nhập học đợt 1."
        ),
        metadata={
            "doc": "Đề án tuyển sinh Trường Đại học Nguyễn Trãi (Mã trường: NTU)",
            "section": "Mục 6: Quỹ học bổng & Ưu đãi tân sinh viên",
            "page": 6,
            "category": "scholarship"
        }
    ),
    Document(
        page_content=(
            "Hồ sơ xét tuyển học bạ và quy trình đăng ký tại Đại học Nguyễn Trãi: "
            "Hồ sơ gồm: "
            "1. Phiếu đăng ký xét tuyển theo mẫu trực tuyến trên website https://daihocnguyentrai.edu.vn/tuyen-sinh/ "
            "2. Bản sao công chứng Học bạ THPT. "
            "3. Bản sao công chứng Căn cước công dân (CCCD). "
            "4. Bản sao Giấy chứng nhận tốt nghiệp THPT tạm thời hoặc Bằng tốt nghiệp THPT. "
            "5. Giấy tờ chứng nhận đối tượng ưu tiên (nếu có). "
            "Thí sinh có thể nộp hồ sơ xét học bạ trực tiếp tại trường hoặc đăng ký trực tuyến qua cổng thông tin tuyển sinh."
        ),
        metadata={
            "doc": "Đề án tuyển sinh Trường Đại học Nguyễn Trãi (Mã trường: NTU)",
            "section": "Mục 7: Hồ sơ & Quy trình xét học bạ",
            "page": 7,
            "category": "procedure"
        }
    ),
    Document(
        page_content=(
            "Thông tin liên hệ Ban Tuyển sinh & Cán bộ Tư vấn Đại học Nguyễn Trãi (NTU): "
            "Địa chỉ: Số 28A Lê Trọng Tấn, Hà Đông, Hà Nội. "
            "Số điện thoại Hotline: 098.192.4302 - 097.489.1001 - 024.3555.8995. "
            "Email: tuyensinh@ntu-hn.edu.vn / daihocnguyentrai.edu.vn. "
            "Nếu thí sinh cần hỏi những nội dung chuyên sâu ngoài đề án tuyển sinh (như thủ tục chuyển điểm tín chỉ đặc thù, ký túc xá cá nhân, chính sách hỗ trợ vay vốn sinh viên ngân hàng chính sách, xin thư giới thiệu việc làm doanh nghiệp đối tác), thí sinh vui lòng để lại số điện thoại hoặc liên hệ trực tiếp Hotline để Cán bộ tư vấn NTU hỗ trợ 1-1."
        ),
        metadata={
            "doc": "Đề án tuyển sinh Trường Đại học Nguyễn Trãi (Mã trường: NTU)",
            "section": "Mục 8: Kênh liên hệ cán bộ tư vấn tuyển sinh NTU",
            "page": 8,
            "category": "contact"
        }
    )
]
