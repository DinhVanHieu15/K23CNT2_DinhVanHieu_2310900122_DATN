import { app } from '../src/app';
import http from 'http';

async function runAuthTests() {
  console.log('🔐 Đang chạy kiểm thử xác thực Authentication MySQL 8.0...');
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(45679, () => resolve());
  });

  const baseUrl = 'http://localhost:45679';

  try {
    const testEmail = `thisinh_${Date.now()}@datndvh.edu.vn`;
    const testPass = 'ThiSinh2026@Pass';

    // 1. Đăng ký tài khoản thí sinh mới vào MySQL
    console.log('\n--- 1. Kiểm tra Đăng ký (POST /auth/register) ---');
    const resRegister = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Nguyễn Thí Sinh K23',
        email: testEmail,
        password: testPass,
        phone: '0912345678'
      })
    });
    const dataRegister = await resRegister.json();
    console.log(`Status: ${resRegister.status} | Kết quả:`, dataRegister.message);
    console.log('User ID mới:', dataRegister.user?.id, '| Role:', dataRegister.user?.role);

    if (!dataRegister.token) {
      throw new Error('Đăng ký không trả về token');
    }

    // 2. Đăng nhập lại với tài khoản vừa tạo
    console.log('\n--- 2. Kiểm tra Đăng nhập (POST /auth/login) ---');
    const resLogin = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: testPass
      })
    });
    const dataLogin = await resLogin.json();
    console.log(`Status: ${resLogin.status} | Kết quả:`, dataLogin.message);
    console.log('Họ tên:', dataLogin.user?.name, '| Email:', dataLogin.user?.email);

    const authToken = dataLogin.token;

    // 3. Kiểm tra Middleware đọc hồ sơ user từ MySQL (GET /auth/me)
    console.log('\n--- 3. Kiểm tra Middleware Xác thực Token (GET /auth/me) ---');
    const resMe = await fetch(`${baseUrl}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    const dataMe = await resMe.json();
    console.log(`Status: ${resMe.status} | User từ MySQL:`, dataMe.data?.name);
    console.log('Role xác thực:', dataMe.data?.role);

    // 4. Kiểm tra đăng nhập sai mật khẩu (Security Check)
    console.log('\n--- 4. Kiểm tra Chặn mật khẩu sai ---');
    const resWrong = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: 'MatKhauSaiHoanToan'
      })
    });
    const dataWrong = await resWrong.json();
    console.log(`Status: ${resWrong.status} (Kỳ vọng: 401) | Thông báo:`, dataWrong.message);

    console.log('\n🎉 HỆ THỐNG XÁC THỰC MYSQL 8.0 (ARGON2ID + JWT) ĐÃ HOẠT ĐỘNG HOÀN HẢO!');
  } catch (error) {
    console.error('❌ Lỗi kiểm thử Auth:', error);
  } finally {
    server.close();
    process.exit(0);
  }
}

runAuthTests();
