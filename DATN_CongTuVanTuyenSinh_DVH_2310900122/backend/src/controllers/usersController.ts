import { Request, Response } from 'express';
import { dbQuery, dbQueryOne } from '../config/mysql';
import { hashPassword } from '../auth/utils';
import { sendInternalServerError } from '../httpErrors';
import { logAuditEvent } from './adminController';

const VALID_ROLES = ['admin', 'staff_admissions', 'editor', 'candidate', 'user'];

export async function getUsers(_req: Request, res: Response) {
  try {
    const users = await dbQuery<any[]>(
      `SELECT id, email, full_name as name, phone, avatar_url as avatar, role, is_active, created_at, updated_at 
       FROM users 
       ORDER BY id ASC`
    );
    return res.json({ success: true, data: users });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy danh sách người dùng');
  }
}

export async function createUser(req: Request, res: Response) {
  try {
    const { email, password, fullName, phone, role } = req.body;
    if (!email || !password || !fullName) {
      return res.status(400).json({ success: false, message: 'Email, mật khẩu và họ tên là bắt buộc.' });
    }
    const assignedRole = VALID_ROLES.includes(role) ? role : 'candidate';

    const existing = await dbQueryOne('SELECT id FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email này đã tồn tại trong hệ thống.' });
    }

    const passwordHash = await hashPassword(password);
    const result = await dbQuery<any>(
      `INSERT INTO users (email, password_hash, full_name, phone, role, is_active, email_verified, token_version)
       VALUES (?, ?, ?, ?, ?, 1, 1, 0)`,
      [email.toLowerCase().trim(), passwordHash, fullName.trim(), phone ? phone.trim() : null, assignedRole]
    );

    await logAuditEvent(
      (req as any).user?.id,
      'CREATE',
      'user',
      String(result.insertId),
      `Tạo tài khoản mới: ${email} (Vai trò: ${assignedRole})`,
      req.ip
    );

    return res.status(201).json({
      success: true,
      message: 'Tạo tài khoản thành công!',
      data: { id: result.insertId, email, name: fullName, role: assignedRole, is_active: 1 }
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Tạo tài khoản người dùng');
  }
}

export async function updateUserRole(req: Request, res: Response) {
  try {
    const userId = Number(req.params.id);
    const { role } = req.body;

    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ success: false, message: 'Vai trò phân quyền không hợp lệ.' });
    }

    const targetUser = await dbQueryOne<any>('SELECT role, email FROM users WHERE id = ?', [userId]);
    if (targetUser && targetUser.role === 'admin' && role !== 'admin') {
      const otherAdmins = await dbQueryOne<any>(
        "SELECT COUNT(*) as count FROM users WHERE role = 'admin' AND is_active = 1 AND id != ?",
        [userId]
      );
      if ((otherAdmins?.count || 0) < 1) {
        return res.status(400).json({
          success: false,
          message: 'Không thể hạ quyền Quản trị viên (Admin) duy nhất còn hoạt động trong hệ thống.'
        });
      }
    }

    await dbQuery('UPDATE users SET role = ?, token_version = token_version + 1 WHERE id = ?', [role, userId]);
    await logAuditEvent(
      (req as any).user?.id,
      'UPDATE_ROLE',
      'user',
      String(userId),
      `Thay đổi vai trò người dùng ID ${userId} thành ${role}`,
      req.ip
    );

    const updated = await dbQueryOne<any>(
      `SELECT id, email, full_name as name, phone, avatar_url as avatar, role, is_active 
       FROM users WHERE id = ?`,
      [userId]
    );

    return res.json({ success: true, message: 'Cập nhật quyền thành công!', data: updated });
  } catch (error) {
    return sendInternalServerError(res, error, 'Cập nhật vai trò người dùng');
  }
}

export async function updateUserStatus(req: Request, res: Response) {
  try {
    const userId = Number(req.params.id);
    const { isActive } = req.body;
    const currentAdminId = (req as any).user?.id;

    if (currentAdminId === userId && !isActive) {
      return res.status(400).json({ success: false, message: 'Không thể tự khóa tài khoản của chính mình.' });
    }

    if (!isActive) {
      const targetUser = await dbQueryOne<any>('SELECT role FROM users WHERE id = ?', [userId]);
      if (targetUser && targetUser.role === 'admin') {
        const otherAdmins = await dbQueryOne<any>(
          "SELECT COUNT(*) as count FROM users WHERE role = 'admin' AND is_active = 1 AND id != ?",
          [userId]
        );
        if ((otherAdmins?.count || 0) < 1) {
          return res.status(400).json({
            success: false,
            message: 'Không thể khóa tài khoản Quản trị viên (Admin) duy nhất còn hoạt động trong hệ thống.'
          });
        }
      }
    }

    const newActiveState = isActive ? 1 : 0;
    await dbQuery('UPDATE users SET is_active = ?, token_version = token_version + 1 WHERE id = ?', [newActiveState, userId]);

    await logAuditEvent(
      currentAdminId,
      newActiveState === 1 ? 'UNLOCK' : 'LOCK',
      'user',
      String(userId),
      `${newActiveState === 1 ? 'Mở khóa' : 'Khóa'} tài khoản người dùng ID ${userId}`,
      req.ip
    );

    return res.json({
      success: true,
      message: newActiveState === 1 ? 'Mở khóa tài khoản thành công!' : 'Khóa tài khoản thành công!'
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Thay đổi trạng thái tài khoản');
  }
}

export async function deleteUser(req: Request, res: Response) {
  try {
    const userId = Number(req.params.id);
    if ((req as any).user?.id === userId) {
      return res.status(400).json({ success: false, message: 'Không thể tự xóa tài khoản của chính mình.' });
    }

    const targetUser = await dbQueryOne<any>('SELECT role FROM users WHERE id = ?', [userId]);
    if (targetUser && targetUser.role === 'admin') {
      const otherAdmins = await dbQueryOne<any>(
        "SELECT COUNT(*) as count FROM users WHERE role = 'admin' AND is_active = 1 AND id != ?",
        [userId]
      );
      if ((otherAdmins?.count || 0) < 1) {
        return res.status(400).json({
          success: false,
          message: 'Không thể xóa tài khoản Quản trị viên (Admin) duy nhất còn hoạt động trong hệ thống.'
        });
      }
    }

    await dbQuery('DELETE FROM user_sessions WHERE user_id = ?', [userId]);
    await dbQuery('DELETE FROM email_verification_tokens WHERE user_id = ?', [userId]);
    await dbQuery('DELETE FROM password_reset_tokens WHERE user_id = ?', [userId]);
    await dbQuery('DELETE FROM social_accounts WHERE user_id = ?', [userId]);
    await dbQuery('DELETE FROM notifications WHERE user_id = ?', [userId]);
    await dbQuery('DELETE FROM consultation_notes WHERE staff_id = ?', [userId]);
    await dbQuery('DELETE FROM consultation_assignments WHERE staff_id = ?', [userId]);
    await dbQuery('DELETE FROM consultation_requests WHERE candidate_user_id = ?', [userId]);
    await dbQuery('DELETE FROM chat_messages WHERE conversation_id IN (SELECT id FROM conversations WHERE user_id = ?)', [userId]);
    await dbQuery('DELETE FROM conversations WHERE user_id = ?', [userId]);
    await dbQuery('UPDATE audit_logs SET user_id = NULL WHERE user_id = ?', [userId]);
    await dbQuery('DELETE FROM users WHERE id = ?', [userId]);

    await logAuditEvent((req as any).user?.id, 'DELETE', 'user', String(userId), `Xóa vĩnh viễn tài khoản ID ${userId}`, req.ip);

    return res.json({ success: true, message: 'Đã xóa vĩnh viễn tài khoản người dùng khỏi hệ thống!' });
  } catch (error) {
    return sendInternalServerError(res, error, 'Xóa tài khoản người dùng');
  }
}
