import { NextFunction, Request, Response } from 'express';
import { verifyAccessToken } from './utils';
import { dbQueryOne } from '../config/mysql';

export async function authenticateToken(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    (req as any).user = null;
    return next();
  }

  let payload: ReturnType<typeof verifyAccessToken>;
  try {
    payload = verifyAccessToken(token);
  } catch {
    (req as any).user = null;
    return next();
  }

  try {
    // Tìm user trong MySQL 8.0 (Kiến trúc chuẩn của đồ án)
    const mysqlUser = await dbQueryOne<any>(
      `SELECT id, email, full_name, phone, avatar_url, role, is_active, token_version 
       FROM users 
       WHERE id = ?`,
      [Number(payload.sub)]
    );

    if (mysqlUser && mysqlUser.is_active && (mysqlUser.token_version ?? 0) === payload.tokenVersion) {
      (req as any).user = {
        ...mysqlUser,
        sub: String(mysqlUser.id),
        name: mysqlUser.full_name,
        avatar: mysqlUser.avatar_url
      };
      return next();
    }
  } catch {
    (req as any).user = null;
  }

  (req as any).user = null;
  return next();
}

export function requireAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (!(req as any).user) {
    return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập để tiếp tục.' });
  }
  return next();
}

export function requireStaff(req: Request, res: Response, next: NextFunction) {
  const role = (req as any).user?.role;
  if (!['admin', 'staff_admissions', 'agent', 'supervisor'].includes(role)) {
    return res.status(403).json({ success: false, message: 'Bạn không có quyền thực hiện thao tác này.' });
  }
  return next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!((req as any).user && (req as any).user.role === 'admin')) {
    return res.status(403).json({ success: false, message: 'Rất tiếc! Chỉ tài khoản Admin mới có quyền thực hiện thao tác này.' });
  }
  return next();
}
