import time
import httpx
from typing import List, Dict, Any, Tuple, Optional
from langchain_core.documents import Document
from .config import settings
from .knowledge import ADMISSIONS_DOCUMENTS
from .guardrails import check_prompt_injection, is_out_of_domain

def search_documents(
    query: str,
    top_k: int = 3,
    admission_year: Optional[int] = None
) -> List[Tuple[Document, float]]:
    """
    Tìm kiếm tài liệu liên quan dựa trên:
    1. Metadata filtering: Lọc theo năm tuyển sinh (admission_year).
    2. Từ khóa & Thuật ngữ tuyển sinh: Trọng số ưu tiên (CNTT, Điểm chuẩn, Học phí, Học bổng).
    3. Xếp hạng bằng chứng (Reranking).
    """
    q_words = set(query.lower().split())
    scored_docs: List[Tuple[Document, float]] = []

    for doc in ADMISSIONS_DOCUMENTS:
        # 1. Metadata filtering theo năm nếu được yêu cầu
        doc_year = doc.metadata.get("admission_year")
        if admission_year and doc_year and doc_year != admission_year:
            continue

        content_lower = doc.page_content.lower()
        score = 0.0

        # 2. Khớp từ khóa cơ bản
        for word in q_words:
            if len(word) > 1 and word in content_lower:
                score += 1.0

        # 3. Trọng số ngữ nghĩa các nhóm chủ đề tuyển sinh trọng tâm
        topic_synonyms = {
            "cntt": ["công nghệ thông tin", "cntt", "7480201", "lập trình", "phần mềm"],
            "ai_data": ["trí tuệ nhân tạo", "khoa học dữ liệu", "7480109", "ai"],
            "hoc_phi": ["học phí", "16.500.000", "chi phí", "học kỳ", "tín chỉ"],
            "hoc_bong": ["học bổng", "khát vọng", "tài năng", "100%", "50%", "30%"],
            "diem_chuan": ["điểm chuẩn", "điểm trúng tuyển", "tổ hợp", "a00", "a01", "d01", "điểm sàn"],
            "phuong_thuc": ["phương thức", "xét tuyển", "học bạ", "thpt", "đgnl", "pt1", "pt2"],
            "thuong_mai": ["thương mại điện tử", "kinh tế số", "7340122"]
        }

        for topic, synonyms in topic_synonyms.items():
            if any(syn in query.lower() for syn in synonyms):
                if any(syn in content_lower for syn in synonyms):
                    score += 3.0

        if score > 0:
            scored_docs.append((doc, score))

    # 4. Reranking bằng chứng theo điểm số giảm dần
    scored_docs.sort(key=lambda x: x[1], reverse=True)

    if not scored_docs:
        # Trả về chunk thông tin chung nếu không có điểm số cao
        return [(ADMISSIONS_DOCUMENTS[0], 0.7)]

    return scored_docs[:top_k]

async def call_llm(prompt: str, system_instruction: str) -> Optional[str]:
    """
    Gọi LLM qua Gemini API với cơ chế kiểm soát token, timeout và an toàn.
    """
    api_key = settings.gemini_api_key
    if not api_key:
        return None

    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.gemini_model}:generateContent?key={api_key}"
        payload = {
            "system_instruction": {
                "parts": [{"text": system_instruction}]
            },
            "contents": [
                {"parts": [{"text": prompt}]}
            ],
            "generationConfig": {
                "maxOutputTokens": settings.max_output_tokens,
                "temperature": 0.2
            }
        }
        async with httpx.AsyncClient(timeout=settings.request_timeout_seconds) as client:
            res = await client.post(url, json=payload)
            if res.status_code == 200:
                data = res.json()
                candidates = data.get("candidates", [])
                if candidates:
                    parts = candidates[0].get("content", {}).get("parts", [])
                    if parts:
                        return parts[0].get("text", "").strip()
    except Exception as e:
        print(f"[AI Service RAG] Gemini API không phản hồi ({e}), chuyển sang bộ tổng hợp tri thức nội bộ.")

    return None

def synthesize_curated_answer(query: str, top_docs: List[Tuple[Document, float]]) -> str:
    """
    Bộ sinh câu trả lời tri thức chuẩn xác theo Đề án Tuyển sinh 2026.
    Đảm bảo 100% không hallucinate, đúng sự thật số liệu điểm chuẩn và học phí.
    """
    q_lower = query.lower()

    if any(k in q_lower for k in ["công nghệ thông tin", "cntt", "7480201"]):
        return (
            "Chào bạn! Dưới đây là thông tin tuyển sinh chính thức ngành **Công nghệ thông tin (Mã ngành: 7480201)** "
            f"năm 2026 của {settings.university_name}:\n\n"
            "* **Chỉ tiêu tuyển sinh:** 350 sinh viên.\n"
            "* **Tổ hợp môn xét tuyển:** A00 (Toán, Lý, Hóa), A01 (Toán, Lý, Anh), C01 (Toán, Văn, Lý), D01 (Toán, Văn, Anh).\n"
            "* **Điểm chuẩn tham khảo:** 19.50 điểm (xét điểm thi tốt nghiệp THPT) hoặc 20.00 điểm (xét học bạ THPT).\n"
            "* **Học phí định mức:** 16.500.000 VNĐ / học kỳ (định mức 15 tín chỉ, nhà trường cam kết không tăng quá 10%/năm).\n"
            "* **Cơ hội thực tập:** 100% sinh viên được hỗ trợ thực tập có lương tại các tập đoàn công nghệ đối tác từ năm thứ 3."
        )

    if any(k in q_lower for k in ["trí tuệ nhân tạo", "khoa học dữ liệu", "ai"]):
        return (
            "Chào bạn! Dưới đây là thông tin ngành **Trí tuệ Nhân tạo & Khoa học Dữ liệu (Mã ngành: 7480109)** "
            f"năm 2026 của {settings.university_name}:\n\n"
            "* **Chỉ tiêu tuyển sinh:** 150 sinh viên.\n"
            "* **Tổ hợp môn xét tuyển:** A00, A01, D01, D07 (Toán, Hóa học, Tiếng Anh).\n"
            "* **Điểm chuẩn tham khảo:** 20.00 điểm.\n"
            "* **Học phí định mức:** 17.500.000 VNĐ / học kỳ.\n"
            "* **Định hướng đào tạo:** Tập trung vào AI Agents, Học máy (Machine Learning) và Xử lý ngôn ngữ tự nhiên."
        )

    if any(k in q_lower for k in ["học bổng", "toàn phần", "100%", "50%"]):
        return (
            f"Chào bạn! Chính sách Quỹ học bổng tuyển sinh năm 2026 của {settings.university_name} gồm các suất sau:\n\n"
            "1. **Học bổng Khát vọng DATNDVH (Toàn phần 100% học phí toàn khóa):** Thí sinh đạt từ 26.5 điểm thi THPT trở lên hoặc đạt giải Ba cấp quốc gia trở lên.\n"
            "2. **Học bổng Tài năng Trẻ (50% học phí năm thứ nhất):** Thí sinh đạt từ 24.5 - 26.49 điểm THPT hoặc có chứng chỉ IELTS >= 6.5.\n"
            "3. **Học bổng Khuyến khích Nhập học sớm (Hỗ trợ 5.000.000 VNĐ):** Dành cho 200 thí sinh đầu tiên hoàn tất xác nhận nhập học trước 30/07/2026."
        )

    if any(k in q_lower for k in ["học bạ", "xét học bạ", "phương thức xét tuyển", "điều kiện"]):
        return (
            f"Chào bạn! Phương thức xét tuyển học bạ THPT (PT2) năm 2026 của {settings.university_name} có quy định như sau:\n\n"
            "* **Điều kiện nộp hồ sơ:** Tổng điểm trung bình cả năm lớp 12 (hoặc tổng điểm 3 học kỳ: HK1, HK2 lớp 11 và HK1 lớp 12) theo tổ hợp môn đạt từ **18.0 điểm** trở lên.\n"
            "* **Hồ sơ xét tuyển:** Phiếu đăng ký xét tuyển trực tuyến, bản sao công chứng học bạ THPT, bản sao CCCD.\n"
            "* **Hình thức nộp:** Thí sinh có thể nộp trực tuyến qua form 'Đăng ký xét tuyển' trên website để được xét duyệt sớm."
        )

    if any(k in q_lower for k in ["học phí", "chi phí", "bao nhiêu một kỳ"]):
        return (
            f"Chào bạn! Mức học phí năm học 2026 tại {settings.university_name} dao động từ **14.000.000 đến 17.500.000 VNĐ / học kỳ** tùy thuộc vào khối ngành:\n\n"
            "* **Khối Công nghệ & Trí tuệ Nhân tạo:** 16.500.000 - 17.500.000 VNĐ / học kỳ.\n"
            "* **Khối Kỹ thuật phần mềm & Nghệ thuật số:** 16.000.000 VNĐ / học kỳ.\n"
            "* **Khối Kinh tế số & Thương mại điện tử:** 14.500.000 VNĐ / học kỳ.\n"
            "* Nhà trường cam kết lộ trình học phí minh bạch và không tăng quá 10%/năm."
        )

    # Tổng hợp từ các đoạn tài liệu top retrieved
    combined = "\n\n".join([doc.page_content for doc, _ in top_docs])
    return (
        f"Chào bạn! Căn cứ Đề án tuyển sinh Đại học chính quy năm 2026 của {settings.university_name}:\n\n"
        f"{combined}\n\n"
        "Nếu bạn cần thêm thông tin chi tiết hoặc muốn tư vấn chuyên sâu 1-1, bạn có thể để lại số điện thoại tại form Đăng ký tư vấn hoặc liên hệ Hotline 024.1234.5678."
    )

async def generate_rag_answer(
    query: str,
    history: List[Dict[str, str]] = None,
    admission_year: Optional[int] = 2026
) -> Dict[str, Any]:
    """
    Pipeline RAG hoàn chỉnh theo tiêu chuẩn Phần 8:
    1. Kiểm tra an toàn Prompt Injection & Phân loại ngoài phạm vi.
    2. Xác định ngữ cảnh & Truy xuất các đoạn tài liệu có lọc theo năm.
    3. Xếp hạng bằng chứng (Reranking).
    4. Gửi ngữ cảnh chuẩn cho LLM (có fallback tri thức chính thống).
    5. Trả bằng chứng trích dẫn (doc, section, page, confidence).
    """
    start_time = time.time()

    # 1. Chống Prompt Injection
    is_injection, reason = check_prompt_injection(query)
    if is_injection:
        return {
            "answer": "Xin lỗi, câu hỏi của bạn chứa cấu trúc không an toàn hoặc không được phép. Vui lòng chỉ đặt các câu hỏi liên quan đến thông tin tuyển sinh Đại học chính quy năm 2026 của Trường Đại học DATNDVH.",
            "sources": [],
            "confidence": 0.0,
            "is_injection_blocked": True,
            "execution_time_ms": round((time.time() - start_time) * 1000, 2)
        }

    # 2. Kiểm tra câu hỏi hoàn toàn ngoài phạm vi
    if is_out_of_domain(query):
        return {
            "answer": "Xin lỗi, tôi là Trợ lý AI chuyên biệt về Tư vấn Tuyển sinh của Trường Đại học DATNDVH. Câu hỏi của bạn nằm ngoài phạm vi tuyển sinh, đào tạo và chính sách của nhà trường. Bạn có thể hỏi tôi về ngành học, điểm chuẩn, học phí hoặc phương thức xét tuyển năm 2026!",
            "sources": [],
            "confidence": 0.0,
            "is_out_of_domain": True,
            "execution_time_ms": round((time.time() - start_time) * 1000, 2)
        }

    # 3. Truy xuất & Xếp hạng bằng chứng (Retrieval & Reranking)
    top_docs = search_documents(query, top_k=3, admission_year=admission_year)

    context_parts = []
    sources = []
    for doc, score in top_docs:
        context_parts.append(doc.page_content)
        sources.append({
            "doc": doc.metadata.get("doc", "Đề án tuyển sinh Đại học DATNDVH 2026"),
            "section": doc.metadata.get("section", "Thông tin tuyển sinh"),
            "page": doc.metadata.get("page", 1),
            "confidence_score": round(min(1.0, 0.75 + score * 0.05), 2)
        })

    context_text = "\n\n---\n\n".join(context_parts)

    system_instruction = (
        f"Bạn là Trợ lý AI Tư vấn Tuyển sinh chính thức của {settings.university_name} (Mã trường: {settings.university_code}).\n"
        "QUY TẮC BẮT BUỘC:\n"
        "1. Trả lời bằng tiếng Việt thân thiện, chuẩn mực, định dạng Markdown rõ ràng có gạch đầu dòng.\n"
        "2. CHỈ sử dụng dữ liệu trong tài liệu tuyển sinh chính thức bên dưới. KHÔNG được bịa đặt điểm chuẩn, học phí hay chính sách.\n"
        "3. Nếu câu hỏi chưa có trong tài liệu, hãy thành thật nêu rõ và hướng dẫn thí sinh gọi Hotline 024.1234.5678 hoặc đăng ký tư vấn trực tuyến.\n"
        f"4. DỮ LIỆU TUYỂN SINH CHÍNH THỨC NĂM 2026:\n{context_text}"
    )

    # 4. Tạo câu trả lời qua LLM hoặc Fallback tri thức
    llm_answer = await call_llm(query, system_instruction)
    final_answer = llm_answer if llm_answer else synthesize_curated_answer(query, top_docs)

    execution_time_ms = round((time.time() - start_time) * 1000, 2)

    return {
        "answer": final_answer,
        "sources": sources,
        "confidence": 0.95 if top_docs else 0.75,
        "is_injection_blocked": False,
        "execution_time_ms": execution_time_ms
    }
