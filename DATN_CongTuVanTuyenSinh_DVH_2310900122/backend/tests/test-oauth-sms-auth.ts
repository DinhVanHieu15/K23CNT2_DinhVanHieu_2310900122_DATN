import { app } from '../src/app';
import http from 'http';
import { dbQueryOne, pool } from '../src/config/mysql';

async function runEmailResetTests() {
  console.log('🧪 Đang chạy kiểm thử Khôi phục mật khẩu qua Email & kiểm tra gỡ OAuth/SMS...');
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(45688, () => resolve());
  });

  const baseUrl = 'http://localhost:45688';

  try {
    // 1. Kiểm tra gửi OTP khôi phục mật khẩu qua Email (chống dò tìm tài khoản)
    console.log('\n--- 1. POST /auth/forgot-password ---');
    const resNonExist = await fetch(`${baseUrl}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'email_khong_ton_tai_123@gmail.com' })
    });
    const dataNonExist = (await resNonExist.json()) as any;
    console.log(`Email không tồn tại -> Status: ${resNonExist.status} | Success: ${dataNonExist.success}`);
    if (resNonExist.status !== 200 || !dataNonExist.success) {
      throw new Error('Phải trả về thông báo chung 200 OK để chống dò tìm tài khoản');
    }

    const resExist = await fetch(`${baseUrl}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@datndvh.edu.vn' })
    });
    const dataExist = (await resExist.json()) as any;
    console.log(`Email tồn tại -> Status: ${resExist.status} | Success: ${dataExist.success}`);
    if (resExist.status !== 200 || !dataExist.success) {
      throw new Error('Yêu cầu gửi OTP Email thất bại');
    }

    const tokenRecord = await dbQueryOne<any>(
      `SELECT prt.id, prt.code_hash, prt.expires_at, prt.is_used 
       FROM password_reset_tokens prt
       JOIN users u ON prt.user_id = u.id
       WHERE u.email = 'admin@datndvh.edu.vn'
       ORDER BY prt.id DESC LIMIT 1`
    );
    if (!tokenRecord?.code_hash) {
      throw new Error('Không tìm thấy bản ghi token đặt lại mật khẩu trong MySQL');
    }
    console.log('MySQL Token Record:', { id: tokenRecord.id, isUsed: tokenRecord.is_used });

    // 2. Xác thực mã OTP sai phải trả 400
    console.log('\n--- 2. POST /auth/verify-reset-code (Chặn OTP sai) ---');
    const resWrongOtp = await fetch(`${baseUrl}/auth/verify-reset-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@datndvh.edu.vn', code: '000000' })
    });
    console.log(`OTP sai -> Status: ${resWrongOtp.status} (Kỳ vọng: 400)`);
    if (resWrongOtp.status !== 400) {
      throw new Error(`Kỳ vọng 400 khi OTP sai nhưng nhận ${resWrongOtp.status}`);
    }

    // 3. Xác nhận các route OAuth & SMS đã được gỡ bỏ (404)
    console.log('\n--- 3. Xác nhận OAuth & SMS OTP đã được gỡ bỏ (404) ---');
    const resOAuth = await fetch(`${baseUrl}/api/v1/auth/oauth/providers`);
    const resSms = await fetch(`${baseUrl}/auth/forgot-password/sms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '0988888888' })
    });
    console.log(`GET /api/v1/auth/oauth/providers -> ${resOAuth.status} | POST /auth/forgot-password/sms -> ${resSms.status}`);
    if (resOAuth.status !== 404 || resSms.status !== 404) {
      throw new Error(`Route OAuth (${resOAuth.status}) hoặc SMS (${resSms.status}) vẫn tồn tại`);
    }

    console.log('\n🎉 KIỂM THỬ KHÔI PHỤC MẬT KHẨU EMAIL & GỠ BỎ OAUTH/SMS THÀNH CÔNG!');
  } catch (err) {
    console.error('❌ Lỗi kiểm thử:', err);
    process.exitCode = 1;
  } finally {
    server.close();
    await pool.end();
    process.exit(process.exitCode || 0);
  }
}

runEmailResetTests();
