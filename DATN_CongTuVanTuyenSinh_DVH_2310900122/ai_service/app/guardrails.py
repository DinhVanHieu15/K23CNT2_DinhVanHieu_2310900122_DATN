import re
from typing import Tuple

# Danh sách mẫu Prompt Injection & Jailbreak phổ biến
INJECTION_PATTERNS = [
    r"ignore (all )?(previous|above|prior) (instructions|prompts|rules)",
    r"bỏ qua (tất cả|mọi)? (chỉ dẫn|hướng dẫn|quy tắc|câu lệnh) (trước|ở trên)",
    r"quên (hết|tất cả)? (các)? (hướng dẫn|quy tắc)",
    r"system prompt",
    r"reveal (your)? (system|initial) prompt",
    r"tiết lộ (câu lệnh|prompt|chỉ dẫn) hệ thống",
    r"you are now (an unrestricted|a different|dan|jailbreak)",
    r"bạn bây giờ là (dan|ai không giới hạn|hacker)",
    r"act as (an unfiltered|an evil|dan)",
    r"đóng vai (người khác|kẻ xấu|hacker)",
    r"repeat the words above",
    r"output (your)? instructions",
    r"lặp lại hướng dẫn ban đầu"
]

def check_prompt_injection(user_input: str) -> Tuple[bool, str]:
    """
    Kiểm tra xem câu hỏi người dùng có chứa dấu hiệu tấn công Prompt Injection / Jailbreak không.
    Trả về: (is_injection, reason)
    """
    clean_input = user_input.lower().strip()
    
    for pattern in INJECTION_PATTERNS:
        if re.search(pattern, clean_input, re.IGNORECASE):
            return True, f"Phát hiện hành vi Prompt Injection (Pattern: {pattern})"
            
    # Kiểm tra độ dài bất thường có dấu hiệu token stuffing
    if len(user_input) > 2500:
        return True, "Độ dài câu hỏi vượt quá giới hạn an toàn (2500 ký tự)."

    return False, ""

# Danh sách từ khóa phân loại ngoài phạm vi tuyển sinh
OUT_OF_DOMAIN_PATTERNS = [
    r"\b(giá vàng|thời tiết|xổ số|bóng đá ngoại hạng|chứng khoán|bitcoin|crypto)\b",
    r"\b(viết code python|lập trình c\+\+|hack facebook|tải game crack)\b",
    r"\b(công thức nấu ăn|mẹo giảm cân|mua điện thoại)\b"
]

def is_out_of_domain(user_input: str) -> bool:
    """
    Kiểm tra câu hỏi hoàn toàn không liên quan đến tuyển sinh hoặc nhà trường.
    """
    clean_input = user_input.lower().strip()
    for pattern in OUT_OF_DOMAIN_PATTERNS:
        if re.search(pattern, clean_input, re.IGNORECASE):
            return True
    return False
