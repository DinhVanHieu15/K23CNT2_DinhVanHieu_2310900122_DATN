from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from .config import settings
from .rag_engine import search_documents, generate_rag_answer
from .ingestion import process_and_ingest_document
from .knowledge import ADMISSIONS_DOCUMENTS

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Microservice AI RAG tư vấn tuyển sinh đại học chính quy 2026 - UniAd AI"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    query: str = Field(..., description="Câu hỏi của thí sinh / phụ huynh")
    history: Optional[List[Dict[str, str]]] = Field(default=[], description="Lịch sử tin nhắn")
    top_k: Optional[int] = Field(default=3, description="Số lượng phân đoạn tài liệu cần truy xuất")
    admission_year: Optional[int] = Field(default=2026, description="Năm tuyển sinh cần lọc")

class SearchRequest(BaseModel):
    query: str
    top_k: Optional[int] = 3
    admission_year: Optional[int] = None

class IngestionRequest(BaseModel):
    title: str = Field(..., description="Tiêu đề tài liệu đề án tuyển sinh")
    content: str = Field(..., description="Nội dung văn bản trích xuất từ đề án")
    admission_year: Optional[int] = Field(default=2026, description="Năm tuyển sinh áp dụng")
    category: Optional[str] = Field(default="admissions_plan", description="Phân loại tài liệu")
    chunk_size: Optional[int] = Field(default=600, description="Kích thước phân đoạn")
    chunk_overlap: Optional[int] = Field(default=80, description="Độ dài gối đầu phân đoạn")

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": settings.app_name,
        "version": settings.app_version,
        "university": settings.university_name,
        "model": settings.gemini_model,
        "total_active_chunks": len(ADMISSIONS_DOCUMENTS)
    }

@app.get("/api/v1/rag/stats")
def get_rag_stats():
    return {
        "success": True,
        "total_documents_in_memory": len(ADMISSIONS_DOCUMENTS),
        "admission_year": settings.admissions_year,
        "model": settings.gemini_model,
        "university_code": settings.university_code
    }

@app.post("/api/v1/rag/ingest")
def ingest_document(req: IngestionRequest):
    """
    Pipeline nạp tài liệu đề án tuyển sinh vào bộ nhớ Vector RAG (Section 8.2)
    """
    try:
        result = process_and_ingest_document(
            title=req.title,
            raw_content=req.content,
            admission_year=req.admission_year or 2026,
            category=req.category or "admissions_plan",
            chunk_size=req.chunk_size or 600,
            chunk_overlap=req.chunk_overlap or 80
        )
        return {
            "success": True,
            "message": f"Nạp tài liệu '{req.title}' thành công vào kho tri thức RAG!",
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/v1/rag/search")
def search_knowledge(req: SearchRequest):
    """
    Truy xuất và lọc tài liệu đề án liên quan (Section 8.3)
    """
    if not req.query.strip():
        raise HTTPException(status_code=400, detail="Query không được để trống")
    results = search_documents(req.query, top_k=req.top_k or 3, admission_year=req.admission_year)
    data = []
    for doc, score in results:
        data.append({
            "content": doc.page_content,
            "metadata": doc.metadata,
            "score": score
        })
    return {"success": True, "count": len(data), "data": data}

@app.post("/api/v1/rag/chat")
async def chat_rag(req: ChatRequest):
    """
    Pipeline sinh câu trả lời RAG thông minh & trích dẫn nguồn (Section 8.3)
    """
    if not req.query.strip():
        raise HTTPException(status_code=400, detail="Query không được để trống")
    
    response = await generate_rag_answer(
        query=req.query,
        history=req.history,
        admission_year=req.admission_year
    )
    return {
        "success": True,
        "data": response
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("ai_service.app.main:app", host="0.0.0.0", port=settings.port, reload=True)
