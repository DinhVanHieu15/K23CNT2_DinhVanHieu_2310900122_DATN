# TÀI LIỆU KIẾN TRÚC RAG CHATBOT AI — UNIAD AI (ĐẠI HỌC DATNDVH)

> **Đồ án tốt nghiệp**: Website Tích Hợp Chatbot AI Tư Vấn Tuyển Sinh Trực Tuyến  
> **Sinh viên**: Đinh Văn Hiếu — MSV: 2310900122 — Lớp: K23CNT2  
> **Tên trường đại học**: Trường Đại học DATNDVH (Mã trường: `DATNDVH`)  
> **Công nghệ AI**: Google Gemini AI (GenAI SDK) + Hybrid Search RAG + MySQL Vector/Chunk Metadata  

---

## 1. TỔNG QUAN KIẾN TRÚC RAG (RETRIEVAL-AUGMENTED GENERATION)

Kiến trúc RAG giải quyết triệt để vấn đề "ảo giác" (hallucination) của LLM trong lĩnh vực tuyển sinh đại học — nơi các thông tin về **mã ngành, tổ hợp môn, ngưỡng điểm xét tuyển, biểu phí học phí và quy chế xét học bạ** đòi hỏi độ chính xác 100%.

```mermaid
flowchart TD
    User([Thí sinh / Phụ huynh]) -->|1. Đặt câu hỏi tuyển sinh| Frontend[ChatbotPage / Widget UI]
    Frontend -->|2. POST /api/v1/chat/send| BackendAPI[Express API Chat Controller]
    
    subgraph KnowledgeRetrieval [Bộ máy Truy xuất Tri thức - RAG Engine]
        BackendAPI -->|3. Chuẩn hóa text & tách từ khóa| Matcher[Keyword & Semantic Matcher]
        Matcher -->|4. Truy vấn Chunk Đề án 2026| DBChunks[(document_chunks_metadata)]
        Matcher -->|5. Truy vấn Ngành & Học phí| DBPrograms[(programs & tuition_policies)]
        Matcher -->|6. Truy vấn FAQ Tuyển sinh| DBFaqs[(faqs)]
    end
    
    KnowledgeRetrieval -->|7. Đóng gói Context & Bằng chứng trích dẫn| ContextBuilder[Admissions Context Builder]
    
    subgraph GenerativeAI [Tầng Sinh Phản hồi AI]
        ContextBuilder -->|8. System Prompt + Context + History| GeminiLLM[Google Gemini 1.5 / 2.5 Flash]
        GeminiLLM -->|9. Sinh câu trả lời tự nhiên| BotResponse[Admissions Bot Reply]
        ContextBuilder -.->|Fallback nếu mất mạng/hết quota| LocalRules[Knowledge Base Fallback]
    end
    
    subgraph DatabasePersistence [Lưu trữ Dữ liệu Hội thoại MySQL]
        BotResponse -->|10. Lưu hội thoại| ConvTable[(conversations)]
        BotResponse -->|11. Lưu tin nhắn| MsgTable[(chat_messages)]
        ContextBuilder -->|12. Lưu bằng chứng trích dẫn| SourceTable[(message_sources)]
    end
    
    BotResponse -->|13. Trả về Client kèm Nguồn Citations & Quick Replies| Frontend
    Frontend -->|14. Hiển thị UI có Nguồn Trang & Nút Đánh giá| User
```

---

## 2. DỮ LIỆU ĐỀ ÁN TUYỂN SINH NĂM 2026 (CHUNKS INDEXED)

Dữ liệu tuyển sinh được phân rã thành các đoạn tri thức chuẩn (Chunks) kèm số trang và mục trong Đề án tuyển sinh chính quy 2026 của Đại học DATNDVH:

| Chunk ID | Mục Đề án | Trang | Nội dung cốt lõi |
|:---:|---|:---:|---|
| **1** | Mục 1: Thông tin chung | Trang 2 | Mã trường `DATNDVH`, trụ sở Hà Nội, tổng chỉ tiêu 2.000 sinh viên. |
| **2** | Mục 2.1: Ngành CNTT | Trang 6 | Mã 7480201, 350 chỉ tiêu, tổ hợp A00, A01, C01, D01, điểm sàn 19.5 (THPT) và 20.0 (Học bạ). Học phí 16.5 triệu/kỳ. |
| **3** | Mục 5: Quỹ học bổng | Trang 14 | Học bổng Khát vọng DATNDVH 100% (>= 26.0 điểm), Học bổng 50% (>= 24.0 điểm / IELTS 6.5+). |
| **4** | Mục 2.2: Ngành Thiết kế đồ họa | Trang 8 | Mã 7210403, 200 chỉ tiêu, tổ hợp H00, V00, D01, A00, học phí 16.0 triệu/kỳ đã gồm phòng iMac. |
| **5** | Mục 2.3: Khối Kinh tế & Marketing | Trang 10 | Mã 7340101 & 7340115, điểm sàn 18.0, chứng chỉ quốc tế Google & Meta. |
| **6** | Mục 2.4: Ngành Ngôn ngữ Hàn | Trang 12 | Mã 7220210, tổ hợp D01, D14, D15, C00, chuẩn đầu ra Topik 4, thực tập hưởng lương tại Hàn Quốc. |
| **7** | Mục 3.2: Quy chế xét học bạ | Trang 4 | Tổng ĐTB 3 môn tổ hợp lớp 12 hoặc 3 học kỳ >= 18.0 điểm. |
| **8** | Mục 4: Hồ sơ & Thời gian | Trang 5 | Phiếu đăng ký, bản sao học bạ, CCCD. Đợt 1 từ 01/03 đến 30/06/2026. |
| **9** | Mục 6: Ký túc xá & Việc làm | Trang 16 | Cam kết 100% KTX tân sinh viên xa nhà, liên kết 150+ doanh nghiệp. |

---

## 3. CƠ CHẾ MINH BẠCH NGUỒN TRÍCH DẪN (CITATIONS)

Bất kỳ câu trả lời nào của AI gửi đến thí sinh đều được đính kèm danh sách `sources`:
```json
{
  "documentName": "Đề án tuyển sinh trình độ Đại học chính quy năm 2026 - Trường Đại học DATNDVH",
  "sectionTitle": "Mục 2.1: Ngành Công nghệ thông tin",
  "pageNumber": 6,
  "sourceUrl": "/docs/de-an-tuyen-sinh-datndvh-2026.pdf",
  "citationText": "Ngành Công nghệ thông tin (Mã ngành: 7480201) chỉ tiêu 350 sinh viên. Xét tuyển theo 4 tổ hợp A00, A01, C01, D01...",
  "confidenceScore": 0.95
}
```

Bảng `message_sources` trong MySQL liên kết khóa ngoại với `chat_messages(id)` để phục vụ việc kiểm toán (Audit Trail) và hiển thị lại khi xem lịch sử hội thoại.

---

## 4. CƠ CHẾ ĐÁNH GIÁ PHẢN HỒI (LIKE / DISLIKE FEEDBACK)

Thí sinh có thể đánh giá tính hữu ích của câu trả lời thông qua nút Like / Dislike:
- **Like (Rating = 5)**: Câu trả lời chính xác, giải đáp đúng thắc mắc.
- **Dislike (Rating = 1)**: Câu trả lời chưa sát nhu cầu hoặc cần bổ sung thông tin.

Dữ liệu được lưu trong bảng `chat_feedback` giúp Ban Tuyển sinh thống kê chất lượng phục vụ của Chatbot AI và liên tục cập nhật thêm tài liệu tri thức vào hệ thống.
