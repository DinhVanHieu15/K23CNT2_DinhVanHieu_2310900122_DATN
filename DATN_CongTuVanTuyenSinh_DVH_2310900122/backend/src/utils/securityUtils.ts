/**
 * Tiện ích Bảo mật & Bảo vệ Dữ liệu Cá nhân (PII Protection & Data Masking)
 * Theo yêu cầu PHẦN 10: BẢO MẬT
 */

/**
 * Ẩn thông tin Email để bảo vệ quyền riêng tư người dùng
 * Ví dụ: "dinhvanhieu@gmail.com" -> "di***eu@gmail.com"
 */
export function maskEmail(email: string | null | undefined): string {
  if (!email || typeof email !== 'string') return '';
  const parts = email.split('@');
  if (parts.length !== 2) return '***@***';
  const [name, domain] = parts;
  if (name.length <= 2) {
    return `${name[0]}***@${domain}`;
  }
  const maskedName = `${name.slice(0, 2)}***${name.slice(-1)}`;
  return `${maskedName}@${domain}`;
}

/**
 * Ẩn thông tin Số điện thoại di động
 * Ví dụ: "0987654321" -> "098***4321"
 */
export function maskPhone(phone: string | null | undefined): string {
  if (!phone || typeof phone !== 'string') return '';
  const cleaned = phone.trim();
  if (cleaned.length < 7) return '***';
  const prefix = cleaned.slice(0, 3);
  const suffix = cleaned.slice(-4);
  return `${prefix}***${suffix}`;
}

/**
 * Làm sạch chuỗi chống tấn công XSS (Cross-Site Scripting)
 */
export function sanitizeInputText(input: string | null | undefined): string {
  if (!input || typeof input !== 'string') return '';
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Kiểm tra độ mạnh mật khẩu theo tiêu chuẩn bảo mật
 * Yêu cầu: Tối thiểu 8 ký tự, có ít nhất 1 chữ cái và 1 chữ số
 */
export function validatePasswordStrength(password: string): { valid: boolean; message?: string } {
  if (!password || typeof password !== 'string') {
    return { valid: false, message: 'Mật khẩu không được để trống.' };
  }
  if (password.length < 8) {
    return { valid: false, message: 'Mật khẩu phải chứa ít nhất 8 ký tự.' };
  }
  if (!/[A-Za-z]/.test(password)) {
    return { valid: false, message: 'Mật khẩu phải chứa ít nhất một chữ cái.' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Mật khẩu phải chứa ít nhất một chữ số.' };
  }
  return { valid: true };
}
