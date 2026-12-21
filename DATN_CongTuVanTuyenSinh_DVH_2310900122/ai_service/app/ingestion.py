import re
import unicodedata
from typing import List, Dict, Any, Optional
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from .knowledge import ADMISSIONS_DOCUMENTS

def normalize_text(text: str) -> str:
    """
    Chuẩn hóa văn bản tiếng Việt: Unicode NFC, xóa khoảng trắng thừa, xóa ký tự điều khiển.
    """
    if not text:
        return ""
    # Chuẩn hóa Unicode
    text = unicodedata.normalize('NFC', text)
    # Xóa ký tự điều khiển không in được
    text = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]', '', text)
    # Chuẩn hóa khoảng trắng và dòng trống liên tiếp
    text = re.sub(r'[ \t]+', ' ', text)
    text = re.sub(r'\n{3,}', '\n\n', text)
    return text.strip()

def process_and_ingest_document(
    title: str,
    raw_content: str,
    admission_year: int = 2026,
    category: str = "general",
    chunk_size: int = 600,
    chunk_overlap: int = 80
) -> Dict[str, Any]:
    """
    Pipeline nạp tài liệu:
    1. Kiểm tra tính hợp lệ của văn bản.
    2. Chuẩn hóa nội dung văn bản.
    3. Chia văn bản thành các chunks có gối đầu (overlap) bằng RecursiveCharacterTextSplitter.
    4. Gán metadata chuẩn hóa (Năm, Tên tài liệu, Mục, Chỉ số phân đoạn).
    5. Nạp vào bộ nhớ chỉ mục vector của AI Service.
    """
    if not raw_content or len(raw_content.strip()) < 20:
        raise ValueError("Nội dung tài liệu quá ngắn hoặc rỗng, không thể nạp vào kho tri thức.")

    clean_content = normalize_text(raw_content)

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        separators=["\n\n", "\n", ". ", "; ", " ", ""]
    )

    chunks = splitter.split_text(clean_content)
    new_documents: List[Document] = []

    for idx, chunk_text in enumerate(chunks):
        doc = Document(
            page_content=chunk_text,
            metadata={
                "doc": title,
                "section": f"Phân đoạn {idx + 1}",
                "page": (idx // 3) + 1,
                "category": category,
                "admission_year": admission_year,
                "chunk_index": idx + 1,
                "status": "indexed"
            }
        )
        new_documents.append(doc)
        ADMISSIONS_DOCUMENTS.append(doc)

    return {
        "title": title,
        "total_chunks": len(new_documents),
        "admission_year": admission_year,
        "status": "indexed",
        "sample_chunk": new_documents[0].page_content[:150] if new_documents else ""
    }
