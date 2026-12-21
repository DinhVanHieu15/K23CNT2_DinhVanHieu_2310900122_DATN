import asyncio
import sys
import os

sys.path.insert(0, os.path.abspath("."))
# Force UTF-8 stdout
sys.stdout.reconfigure(encoding='utf-8')

from ai_service.app.rag_engine import generate_rag_answer

async def main():
    print("🚀 Đang kiểm thử AI Service LangChain RAG...")
    res = await generate_rag_answer("Ngành Công nghệ thông tin học phí bao nhiêu và xét những tổ hợp nào?")
    print("✅ Phản hồi AI:")
    print(res["answer"])
    print(f"\n📚 Số tài liệu trích dẫn: {len(res['sources'])}")
    for i, s in enumerate(res["sources"], 1):
        print(f"  {i}. {s['doc']} - {s['section']} (Trang {s['page']})")
    print(f"⏱️ Thời gian thực thi: {res['execution_time_ms']} ms")

if __name__ == "__main__":
    asyncio.run(main())
