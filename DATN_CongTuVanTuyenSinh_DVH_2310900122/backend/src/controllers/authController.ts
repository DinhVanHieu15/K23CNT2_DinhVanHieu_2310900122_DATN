import { Request, Response } from 'express';
import crypto from 'node:crypto';
import { dbQuery, dbQueryOne } from '../config/mysql';
import { generateToken, hashOneTimeSecret, hashPassword, verifyPassword } from '../auth/utils';
import { sendPasswordResetCode, sendWelcomeEmail } from '../config/mail';
import { sendInternalServerError } from '../httpErrors';

export async function register(req: Request, res: Response) {
  try {
    const { fullName, email, password, phone } = req.body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      typeof fullName !== 'string' ||
      !email.trim() ||
      !fullName.trim() ||
      password.length < 8 ||
      password.length > 128
    ) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp đầy đủ thông tin hợp lệ (mật khẩu từ 8 - 128 ký tự).' });
    }

    const emailLower = email.toLowerCase().trim();
    const existing = await dbQueryOne('SELECT id FROM users WHERE email = ?', [emailLower]);
    if (existing) {
      return res.status(400).json({ success: false, message: 'Địa chỉ Email này đã được đăng ký tài khoản!' });
    }

    const passwordHash = await hashPassword(password);
    const insertResult = await dbQuery<any>(
      `INSERT INTO users (email, password_hash, full_name, phone, role, is_active, email_verified, token_version)
       VALUES (?, ?, ?, ?, 'candidate', 1, 0, 0)`,
      [emailLower, passwordHash, fullName.trim(), phone ? phone.trim() : null]
    );

    const newUserId = insertResult.insertId;
    const token = generateToken(String(newUserId), 0);

    sendWelcomeEmail(emailLower, fullName.trim()).catch((err) =>
      console.warn('[Mail Service] Không thể gửi thư chào mừng:', err.message)
    );

    return res.status(201).json({
      success: true,
      message: 'Đăng ký tài khoản tuyển sinh thành công!',
      token,
      user: {
        id: newUserId,
        name: fullName.trim(),
        email: emailLower,
        role: 'candidate',
        phone: phone || ''
      }
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Đăng ký tài khoản thí sinh');
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password ||
      password.length > 128
    ) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp email và mật khẩu!' });
    }

    const emailLower = email.toLowerCase().trim();
    const user = await dbQueryOne<any>(
      `SELECT id, email, password_hash, full_name, phone, avatar_url, role, is_active, token_version 
       FROM users 
       WHERE email = ?`,
      [emailLower]
    );

    if (!user || !user.is_active) {
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không chính xác!' });
    }

    if (!user.password_hash) {
      return res.status(401).json({ success: false, message: 'Tài khoản chưa được thiết lập mật khẩu. Vui lòng sử dụng chức năng Quên mật khẩu qua Email.' });
    }

    const passwordResult = await verifyPassword(password, user.password_hash);
    if (!passwordResult.valid) {
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không chính xác!' });
    }

    if (passwordResult.needsRehash) {
      const newHash = await hashPassword(password);
      await dbQuery('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, user.id]);
    }

    const token = generateToken(String(user.id), user.token_version ?? 0);

    return res.json({
      success: true,
      message: 'Đăng nhập thành công!',
      token,
      user: {
        id: user.id,
        name: user.full_name,
        email: user.email,
        role: user.role,
        avatar: user.avatar_url,
        phone: user.phone || ''
      }
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Đăng nhập người dùng');
  }
}

export async function getMe(req: Request, res: Response) {
  try {
    const userId = Number((req as any).user?.id);
    const user = await dbQueryOne<any>('SELECT * FROM users WHERE id = ?', [userId]);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy thông tin tài khoản.' });
    }

    return res.json({
      success: true,
      data: {
        id: user.id,
        name: user.full_name,
        email: user.email,
        role: user.role,
        avatar: user.avatar_url,
        phone: user.phone || '',
        dob: user.dob ? user.dob.toISOString().split('T')[0] : '',
        gender: user.gender || 'male',
        identity_card: user.identity_card || '',
        province: user.province || '',
        district: user.district || '',
        address: user.address || '',
        high_school: user.high_school || '',
        graduation_year: user.graduation_year || 2026,
        priority_area: user.priority_area || 'KV3',
        priority_group: user.priority_group || 'Không'
      }
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy thông tin tài khoản');
  }
}

export async function logout(_req: Request, res: Response) {
  try {
    res.clearCookie('token');
    return res.json({ success: true, message: 'Đăng xuất phiên làm việc thành công!' });
  } catch {
    return res.json({ success: true, message: 'Đăng xuất thành công!' });
  }
}

export async function uploadAvatar(req: Request, res: Response) {
  try {
    const userId = Number((req as any).user?.id);

    if (req.file) {
      const avatarUrl = `/uploads/images/${req.file.filename}`;
      await dbQuery('UPDATE users SET avatar_url = ? WHERE id = ?', [avatarUrl, userId]);
      return res.json({
        success: true,
        message: 'Tải lên ảnh đại diện thành công!',
        avatarUrl
      });
    }

    const { avatarBase64 } = req.body;
    if (avatarBase64 && typeof avatarBase64 === 'string') {
      await dbQuery('UPDATE users SET avatar_url = ? WHERE id = ?', [avatarBase64, userId]);
      return res.json({
        success: true,
        message: 'Cập nhật ảnh đại diện thành công!',
        avatarUrl: avatarBase64
      });
    }

    return res.status(400).json({ success: false, message: 'Vui lòng chọn tệp ảnh đại diện từ máy tính hoặc album điện thoại.' });
  } catch (error) {
    return sendInternalServerError(res, error, 'Cập nhật ảnh đại diện');
  }
}

export async function updateProfile(req: Request, res: Response) {
  try {
    const userId = Number((req as any).user?.id);
    const {
      name,
      phone,
      avatar,
      dob,
      gender,
      identityCard,
      province,
      district,
      address,
      highSchool,
      graduationYear,
      priorityArea,
      priorityGroup,
      currentPassword,
      newPassword
    } = req.body;

    const user = await dbQueryOne<any>('SELECT * FROM users WHERE id = ?', [userId]);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng.' });
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ success: false, message: 'Vui lòng nhập mật khẩu hiện tại để xác thực đổi mật khẩu.' });
      }
      const checkCurrent = await verifyPassword(currentPassword, user.password_hash);
      if (!checkCurrent.valid) {
        return res.status(400).json({ success: false, message: 'Mật khẩu hiện tại không chính xác!' });
      }
      if (newPassword.length < 8) {
        return res.status(400).json({ success: false, message: 'Mật khẩu mới phải từ 8 ký tự trở lên.' });
      }
      const newHash = await hashPassword(newPassword);
      await dbQuery('UPDATE users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?', [newHash, userId]);
    }

    const updatedName = name && typeof name === 'string' ? name.trim() : user.full_name;
    const updatedPhone = phone !== undefined ? String(phone).trim() : user.phone;
    const updatedAvatar = avatar && typeof avatar === 'string' ? avatar.trim() : user.avatar_url;
    const updatedDob = dob ? String(dob).trim() : user.dob;
    const updatedGender = gender ? String(gender).trim() : user.gender || 'male';
    const updatedIdCard = identityCard !== undefined ? String(identityCard).trim() : user.identity_card;
    const updatedProvince = province !== undefined ? String(province).trim() : user.province;
    const updatedDistrict = district !== undefined ? String(district).trim() : user.district;
    const updatedAddress = address !== undefined ? String(address).trim() : user.address;
    const updatedHighSchool = highSchool !== undefined ? String(highSchool).trim() : user.high_school;
    const updatedGradYear = graduationYear ? Number(graduationYear) : user.graduation_year || 2026;
    const updatedArea = priorityArea !== undefined ? String(priorityArea).trim() : user.priority_area || 'KV3';
    const updatedGroup = priorityGroup !== undefined ? String(priorityGroup).trim() : user.priority_group || 'Không';

    await dbQuery(
      `UPDATE users 
       SET full_name = ?, phone = ?, avatar_url = ?, dob = ?, gender = ?, 
           identity_card = ?, province = ?, district = ?, address = ?, 
           high_school = ?, graduation_year = ?, priority_area = ?, priority_group = ? 
       WHERE id = ?`,
      [
        updatedName, updatedPhone, updatedAvatar, updatedDob || null, updatedGender,
        updatedIdCard || null, updatedProvince || null, updatedDistrict || null, updatedAddress || null,
        updatedHighSchool || null, updatedGradYear, updatedArea, updatedGroup,
        userId
      ]
    );

    return res.json({
      success: true,
      message: 'Cập nhật hồ sơ cá nhân thành công!',
      data: {
        id: userId,
        name: updatedName,
        email: user.email,
        phone: updatedPhone,
        avatar: updatedAvatar,
        role: user.role,
        dob: updatedDob,
        gender: updatedGender,
        identity_card: updatedIdCard,
        province: updatedProvince,
        district: updatedDistrict,
        address: updatedAddress,
        high_school: updatedHighSchool,
        graduation_year: updatedGradYear,
        priority_area: updatedArea,
        priority_group: updatedGroup
      }
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Cập nhật thông tin tài khoản');
  }
}

export async function forgotPasswordEmail(req: Request, res: Response) {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập địa chỉ email hợp lệ!' });
    }

    const genericSuccessMessage = 'Nếu địa chỉ email tồn tại trong hệ thống Đại học DATNDVH, mã xác thực 6 số đã được gửi tới hộp thư của bạn. Vui lòng kiểm tra hộp thư đến hoặc mục thư rác.';
    const user = await dbQueryOne<any>('SELECT id FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.json({ success: true, message: genericSuccessMessage });
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    const tokenHash = crypto.randomBytes(32).toString('hex');
    const codeHash = hashOneTimeSecret(code);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await dbQuery('UPDATE password_reset_tokens SET is_used = 1 WHERE user_id = ?', [user.id]);
    await dbQuery(
      `INSERT INTO password_reset_tokens (user_id, token_hash, code_hash, expires_at)
       VALUES (?, ?, ?, ?)`,
      [user.id, tokenHash, codeHash, expiresAt]
    );

    try {
      await sendPasswordResetCode(email, code);
    } catch (mailError) {
      await dbQuery('UPDATE password_reset_tokens SET is_used = 1 WHERE user_id = ?', [user.id]);
      console.error('[Mail Service] Không thể gửi email thực tế qua SMTP:', mailError);
      return res.status(503).json({
        success: false,
        message: 'Hệ thống gửi email tạm thời gián đoạn. Vui lòng thử lại sau hoặc liên hệ Ban Tuyển sinh.'
      });
    }

    return res.json({ success: true, message: genericSuccessMessage });
  } catch (error) {
    return sendInternalServerError(res, error, 'Yêu cầu đặt lại mật khẩu');
  }
}

export async function verifyResetCode(req: Request, res: Response) {
  try {
    const email = String(req.body.email || req.body.identifier || '').toLowerCase().trim();
    const code = String(req.body.code || '').trim();

    if (!email) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp địa chỉ Email.' });
    }

    const user = await dbQueryOne<any>('SELECT id FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(400).json({ success: false, message: 'Tài khoản không hợp lệ hoặc không tồn tại.' });
    }

    const tokenRow = await dbQueryOne<any>(
      `SELECT id, token_hash, code_hash, expires_at 
       FROM password_reset_tokens 
       WHERE user_id = ? AND is_used = 0 
       ORDER BY id DESC LIMIT 1`,
      [user.id]
    );

    if (!tokenRow || new Date(tokenRow.expires_at) < new Date()) {
      return res.status(400).json({ success: false, message: 'Mã xác thực đã hết hạn hoặc không tồn tại. Vui lòng yêu cầu mã mới.' });
    }

    const expectedHash = hashOneTimeSecret(code);
    if (tokenRow.code_hash !== expectedHash) {
      return res.status(400).json({ success: false, message: 'Mã xác thực 6 số không chính xác!' });
    }

    return res.json({
      success: true,
      resetToken: tokenRow.token_hash,
      message: 'Xác thực mã thành công. Vui lòng thiết lập mật khẩu mới.'
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Xác thực mã OTP');
  }
}

export async function resetPassword(req: Request, res: Response) {
  try {
    const email = String(req.body.email || req.body.identifier || '').toLowerCase().trim();
    const { resetToken, newPassword } = req.body;

    if (!email || !resetToken || !newPassword || newPassword.length < 8) {
      return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có ít nhất 8 ký tự.' });
    }

    const user = await dbQueryOne<any>('SELECT id FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(400).json({ success: false, message: 'Yêu cầu không hợp lệ.' });
    }

    const tokenRow = await dbQueryOne<any>(
      `SELECT id, expires_at FROM password_reset_tokens 
       WHERE user_id = ? AND token_hash = ? AND is_used = 0`,
      [user.id, resetToken]
    );

    if (!tokenRow || new Date(tokenRow.expires_at) < new Date()) {
      return res.status(400).json({ success: false, message: 'Phiên đặt lại mật khẩu đã hết hạn. Vui lòng thực hiện lại.' });
    }

    const newHash = await hashPassword(newPassword);
    await dbQuery('UPDATE users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?', [newHash, user.id]);
    await dbQuery('UPDATE password_reset_tokens SET is_used = 1 WHERE id = ?', [tokenRow.id]);

    return res.json({ success: true, message: 'Đặt lại mật khẩu thành công! Bây giờ bạn có thể đăng nhập bằng mật khẩu mới.' });
  } catch (error) {
    return sendInternalServerError(res, error, 'Thiết lập mật khẩu mới');
  }
}
