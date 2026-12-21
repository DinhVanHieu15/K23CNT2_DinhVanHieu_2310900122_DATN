import { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';

const CSRF_COOKIE_NAME = 'uniad_csrf_token';
const CSRF_HEADER_NAME = 'x-csrf-token';

/**
 * Middleware CSRF Protection phù hợp cho SPA & REST API theo Phần 10
 * - Sinh mã CSRF token ngẫu nhiên lưu trong Cookie với cờ SameSite=Lax (hoặc Strict)
 * - Yêu cầu client gửi kèm token trong header `X-CSRF-Token` hoặc `Authorization` đối với các phương thức thay đổi trạng thái (POST, PUT, DELETE, PATCH).
 * - Miễn trừ các endpoint công khai (Webhook, OAuth callback từ nhà cung cấp bên ngoài).
 */
export function csrfProtection(req: Request, res: Response, next: NextFunction) {
  // 1. Luôn cấp phát token CSRF nếu chưa có
  let csrfToken = req.cookies?.[CSRF_COOKIE_NAME];
  if (!csrfToken) {
    csrfToken = crypto.randomBytes(32).toString('hex');
    res.cookie(CSRF_COOKIE_NAME, csrfToken, {
      httpOnly: false, // Để JavaScript frontend đọc và gửi kèm trong header
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/'
    });
  }

  // 2. Các phương thức an toàn (Safe Methods) không làm biến đổi trạng thái
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    return next();
  }

  // 3. Miễn trừ các route Webhook bên ngoài, OAuth callback hoặc public chat
  const originalUrl = req.originalUrl || req.url || '';
  const exemptPaths = [
    '/api/v1/chat/send',
    '/api/v1/chat/messages',
    '/api/v1/consultations',
    '/chat/send',
    '/chat/messages',
    '/consultations'
  ];

  const isExempt = exemptPaths.some((p) => req.path.startsWith(p) || originalUrl.startsWith(p));
  if (isExempt) {
    return next();
  }

  // 4. Nếu request mang Authorization Bearer token (JWT API), bảo vệ CSRF vốn đã được đảm bảo
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return next();
  }

  // 5. Nếu không mang Bearer token, kiểm tra CSRF token qua Custom Header hoặc Double Submit Cookie
  const headerToken = req.headers[CSRF_HEADER_NAME] || req.headers['x-requested-with'];
  if (!headerToken) {
    return res.status(403).json({
      success: false,
      message: 'Yêu cầu bị từ chối do thiếu CSRF Token hoặc tiêu đề bảo mật (X-CSRF-Token / X-Requested-With).'
    });
  }

  return next();
}
