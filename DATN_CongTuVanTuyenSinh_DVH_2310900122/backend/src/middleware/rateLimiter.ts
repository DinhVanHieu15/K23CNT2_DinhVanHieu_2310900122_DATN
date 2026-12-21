import { Request, Response, NextFunction } from 'express';

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

// Bộ nhớ đệm lưu trữ số lượt yêu cầu theo IP / Key trong RAM (sliding window)
const rateLimitStore = new Map<string, RateLimitRecord>();

// Định kỳ dọn dẹp các bản ghi đã quá hạn mỗi 5 phút để tránh rò rỉ bộ nhớ
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of rateLimitStore.entries()) {
    if (now > record.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}, 5 * 60 * 1000).unref();

export interface RateLimitOptions {
  windowMs: number; // Thời gian cửa sổ tính bằng milliseconds
  max: number;      // Số request tối đa trong cửa sổ
  message?: string; // Thông báo lỗi khi chạm ngưỡng
}

/**
 * Middleware Rate Limiter theo chuẩn Section 5.3
 * Bảo vệ hệ thống khỏi tấn công DDoS, Brute-force và lạm dụng API Chatbot AI
 */
export function createRateLimiter(options: RateLimitOptions) {
  const { windowMs, max, message = 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.' } = options;

  return (req: Request, res: Response, next: NextFunction) => {
    // Ưu tiên User ID đã đăng nhập, nếu chưa thì dùng IP
    const clientKey = (req as any).user?.id
      ? `user_${(req as any).user.id}`
      : req.ip || req.socket.remoteAddress || 'unknown';

    const now = Date.now();
    let record = rateLimitStore.get(clientKey);

    if (!record || now > record.resetTime) {
      record = {
        count: 1,
        resetTime: now + windowMs
      };
      rateLimitStore.set(clientKey, record);
    } else {
      record.count += 1;
    }

    const remaining = Math.max(0, max - record.count);
    const retryAfterSeconds = Math.ceil((record.resetTime - now) / 1000);

    // Gán header theo chuẩn RFC 6585
    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', remaining);

    if (record.count > max) {
      res.setHeader('Retry-After', retryAfterSeconds);
      return res.status(429).json({
        success: false,
        message,
        retryAfter: retryAfterSeconds
      });
    }

    return next();
  };
}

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
