# PHỤ LỤC — TRÍCH ĐOẠN MÃ NGUỒN TIÊU BIỂU HỆ THỐNG UNIAD AI

> **Đề tài**: Xây dựng Cổng thông tin và Trợ lý Chatbot AI tư vấn tuyển sinh đại học trực tuyến (UniAd AI)  
> **Sinh viên thực hiện**: **Đinh Văn Hiếu** — **MSV**: `2310900122` — **Lớp**: `K23CNT2`  

---

*Phụ lục 1. Middleware giới hạn tần suất chống spam API, chống Brute-force đăng nhập và bảo vệ Chatbot AI (`backend/src/middleware/rateLimiter.ts`)*

```ts
// 1. Giới hạn chung: 120 req / phút
export const generalLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 120,
  message: 'Hệ thống đang tiếp nhận nhiều lượt truy cập. Vui lòng chờ giây lát.'
});

// 2. Giới hạn bảo vệ đăng nhập/xác thực (chống Brute-force): 15 req / 15 phút
export const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Bạn đã thử đăng nhập quá nhiều lần. Vui lòng thử lại sau 15 phút để bảo vệ tài khoản.'
});

// 3. Giới hạn truy vấn Chatbot AI RAG: 25 req / phút
export const chatAiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 25,
  message: 'Bạn đang đặt câu hỏi quá nhanh cho Trợ lý AI. Vui lòng đợi vài giây để AI hoàn tất câu trả lời.'
});
```

---

*Phụ lục 2. Định nghĩa cấu trúc tin nhắn hội thoại và hộp trích dẫn nguồn RAG (`frontend/src/pages/chatbot/ChatbotPage.tsx`)*

```ts
interface CitationSource {
  documentName: string;
  sectionTitle?: string;
  pageNumber?: number;
  sourceUrl?: string;
  citationText?: string;
  confidenceScore?: number;
}

interface ChatItem {
  id: string;
  sender: 'user' | 'candidate' | 'bot' | 'staff';
  content: string;
  sources?: CitationSource[];
  quickReplies?: Array<{ id?: string; label: string; payload?: string }>;
  userRating?: number | null;
}
```

---

*Phụ lục 3. Hàm băm mật khẩu chuẩn Argon2id và cấp phát JSON Web Token (`backend/src/auth/utils.ts`)*

```ts
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, { type: argon2.argon2id });
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<{ valid: boolean; needsRehash: boolean }> {
  if (!storedHash.startsWith('$argon2id$')) {
    return { valid: false, needsRehash: false };
  }
  return {
    valid: await argon2.verify(storedHash, password),
    needsRehash: argon2.needsRehash(storedHash)
  };
}

export function generateToken(userId: string, tokenVersion = 0): string {
  return jwt.sign(
    { sub: userId, tokenVersion },
    env.jwtAccessSecret,
    { expiresIn: env.jwtAccessExpiresIn as jwt.SignOptions['expiresIn'] }
  );
}
```

---

*Phụ lục 4. Tầng lọc an toàn chống Prompt Injection và câu hỏi ngoài phạm vi tuyển sinh (`ai_service/app/guardrails.py`)*

```python
import re
from typing import Tuple

INJECTION_PATTERNS = [
    r"ignore (all )?(previous|above|prior) (instructions|prompts|rules)",
    r"bỏ qua (tất cả|mọi)? (chỉ dẫn|hướng dẫn|quy tắc|câu lệnh) (trước|ở trên)",
    r"reveal (your)? (system|initial) prompt",
    r"tiết lộ (câu lệnh|prompt|chỉ dẫn) hệ thống"
]

def check_prompt_injection(user_input: str) -> Tuple[bool, str]:
    clean_input = user_input.lower().strip()
    for pattern in INJECTION_PATTERNS:
        if re.search(pattern, clean_input, re.IGNORECASE):
            return True, f"Phát hiện hành vi Prompt Injection (Pattern: {pattern})"
    if len(user_input) > 2500:
        return True, "Độ dài câu hỏi vượt quá giới hạn an toàn (2500 ký tự)."
    return False, ""
```

---

*Phụ lục 5. Cấu hình bể kết nối MySQL Server 8.0 (`backend/src/config/mysql.ts`)*

```ts
import mysql, { PoolOptions } from 'mysql2/promise';

const poolConfig: PoolOptions = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'uniad_datndvh',
  waitForConnections: true,
  connectionLimit: 15,
  maxIdle: 10,
  idleTimeout: 60000,
  enableKeepAlive: true,
  charset: 'utf8mb4'
};
```
