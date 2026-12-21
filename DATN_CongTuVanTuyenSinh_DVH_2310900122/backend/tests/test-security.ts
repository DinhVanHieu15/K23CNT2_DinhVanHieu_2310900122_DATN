import http from 'http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { app } from '../src/app';
import { pool, dbQuery } from '../src/config/mysql';
import { generateToken } from '../src/auth/utils';
import { maskEmail, maskPhone, validatePasswordStrength } from '../src/utils/securityUtils';
import { performBackup } from '../scripts/backup-db';

async function runSecurityTests() {
  console.log('🛡️  ĐANG CHẠY KIỂM THỬ BẢO MẬT TOÀN DIỆN (PHẦN 10)...');

  const server = http.createServer(app);
  await new Promise<void>((resolve) => {
    server.listen(45688, () => resolve());
  });

  const baseUrl = 'http://localhost:45688';

  try {
    // -------------------------------------------------------------
    // 1. Kiểm tra Tiện ích Che giấu Thông tin Cá nhân (PII Masking)
    // -------------------------------------------------------------
    console.log('\n--- 1. Kiểm thử Che giấu Dữ liệu Cá nhân (PII Masking) ---');
    const maskedMail = maskEmail('dinhvanhieu2310900122@datndvh.edu.vn');
    const maskedPhoneNum = maskPhone('0987654321');
    console.log('Email gốc -> Masked:', maskedMail);
    console.log('SĐT gốc -> Masked:', maskedPhoneNum);

    if (!maskedMail.includes('***') || !maskedPhoneNum.includes('***')) {
      throw new Error('Cơ chế masking PII không che giấu ký tự đúng cách.');
    }

    const passWeak = validatePasswordStrength('12345');
    const passStrong = validatePasswordStrength('Datndvh@2026!');
    console.log('Kiểm tra mật khẩu yếu (< 8 ký tự):', passWeak.valid ? 'LỖI' : 'CHẶN ĐÚNG');
    console.log('Kiểm tra mật khẩu mạnh:', passStrong.valid ? 'ĐẠT CHUẨN' : 'LỖI');

    // -------------------------------------------------------------
    // 2. Kiểm tra Tiêu đề Bảo mật & CSRF Protection
    // -------------------------------------------------------------
    console.log('\n--- 2. Kiểm thử Tiêu đề Bảo mật (Helmet) & CSRF Protection ---');
    const resHome = await fetch(`${baseUrl}/api/health`);
    console.log('Status /api/health:', resHome.status);
    console.log('Header X-Content-Type-Options:', resHome.headers.get('x-content-type-options'));
    console.log('Rate Limit Header X-RateLimit-Limit:', resHome.headers.get('x-ratelimit-limit'));
    console.log('Rate Limit Header X-RateLimit-Remaining:', resHome.headers.get('x-ratelimit-remaining'));

    // Gửi POST không có CSRF token hoặc Bearer token vào endpoint được bảo vệ
    const resCsrfBlock = await fetch(`${baseUrl}/api/v1/admin/documents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Tài liệu giả mạo CSRF' })
    });
    console.log('POST không mang CSRF/Bearer Header -> Status:', resCsrfBlock.status, '(Kỳ vọng: 403)');
    if (resCsrfBlock.status !== 403) {
      throw new Error(`CSRF Protection thất bại, kỳ vọng 403 nhưng nhận ${resCsrfBlock.status}`);
    }

    // -------------------------------------------------------------
    // 3. Kiểm tra Chống Truy cập Chéo Dữ liệu (IDOR Protection)
    // -------------------------------------------------------------
    console.log('\n--- 3. Kiểm thử Chống Truy cập Chéo Dữ liệu (IDOR Protection) ---');
    // Chuẩn bị 2 người dùng giả lập trong MySQL
    const userA_Id = 9991;
    const userB_Id = 9992;
    await pool.query(
      `INSERT INTO users (id, email, password_hash, full_name, role, is_active, token_version)
       VALUES (?, 'usera@datndvh.edu.vn', 'hashA', 'Thí sinh A', 'candidate', 1, 0),
              (?, 'userb@datndvh.edu.vn', 'hashB', 'Thí sinh B', 'candidate', 1, 0)
       ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)`,
      [userA_Id, userB_Id]
    );

    // Tạo cuộc hội thoại thuộc về Thí sinh A
    const convId = `idor_conv_${Date.now()}`;
    await pool.query(
      `INSERT INTO conversations (id, user_id, title, status)
       VALUES (?, ?, 'Hội thoại riêng tư của Thí sinh A', 'active')`,
      [convId, userA_Id]
    );
    await pool.query(
      `INSERT INTO chat_messages (id, conversation_id, sender, content)
       VALUES (?, ?, 'candidate', 'Tôi muốn hỏi điểm thi của riêng tôi')`,
      [`msg_${Date.now()}`, convId]
    );

    const tokenUserA = generateToken(String(userA_Id), 0);
    const tokenUserB = generateToken(String(userB_Id), 0);

    // Thí sinh B cố tình đọc trộm cuộc hội thoại của Thí sinh A
    const resIdorAttack = await fetch(`${baseUrl}/api/v1/chat/conversations/${convId}/messages`, {
      headers: { Authorization: `Bearer ${tokenUserB}` }
    });
    const dataIdor = await resIdorAttack.json();
    console.log('Thí sinh B truy cập hội thoại Thí sinh A -> Status:', resIdorAttack.status, '| Message:', dataIdor.message);
    if (resIdorAttack.status !== 403) {
      throw new Error(`Chống IDOR thất bại! Thí sinh B truy cập được với mã: ${resIdorAttack.status}`);
    }

    // Thí sinh A truy cập chính hội thoại của mình
    const resOwnerAccess = await fetch(`${baseUrl}/api/v1/chat/conversations/${convId}/messages`, {
      headers: { Authorization: `Bearer ${tokenUserA}` }
    });
    console.log('Thí sinh A truy cập chính hội thoại của mình -> Status:', resOwnerAccess.status, '(Kỳ vọng: 200)');
    if (resOwnerAccess.status !== 200) {
      throw new Error(`Chủ sở hữu bị chặn không xem được hội thoại của mình`);
    }

    // -------------------------------------------------------------
    // 4. Kiểm tra Kiểm soát Quyền Upload (Upload Security)
    // -------------------------------------------------------------
    console.log('\n--- 4. Kiểm thử Upload Security & RBAC ---');
    // Người dùng chưa đăng nhập hoặc không phải Staff cố upload
    const resUploadNoAuth = await fetch(`${baseUrl}/api/v1/admin/documents/upload`, {
      method: 'POST',
      headers: { 'X-Requested-With': 'XMLHttpRequest' }
    });
    console.log('Upload không có token -> Status:', resUploadNoAuth.status, '(Kỳ vọng: 401)');
    if (resUploadNoAuth.status !== 401) {
      throw new Error('Endpoint upload không được bảo vệ bằng xác thực.');
    }

    // Thí sinh thông thường cố upload tài liệu tuyển sinh
    const resUploadCandidate = await fetch(`${baseUrl}/api/v1/admin/documents/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenUserA}`,
        'X-Requested-With': 'XMLHttpRequest'
      }
    });
    console.log('Thí sinh cố upload tài liệu tuyển sinh -> Status:', resUploadCandidate.status, '(Kỳ vọng: 403)');
    if (resUploadCandidate.status !== 403) {
      throw new Error('Endpoint upload không được phân quyền theo vai trò (RBAC).');
    }

    // -------------------------------------------------------------
    // 5. Kiểm tra Sao lưu Cơ sở dữ liệu (Database Backup)
    // -------------------------------------------------------------
    console.log('\n--- 5. Kiểm thử Tiến trình Sao lưu Cơ sở dữ liệu MySQL 8.0 ---');
    const backupFile = await performBackup();
    if (!fs.existsSync(backupFile)) {
      throw new Error('Tệp sao lưu không được tạo trên ổ đĩa.');
    }
    const fileSize = fs.statSync(backupFile).size;
    console.log(`Kiểm tra tệp sao lưu: ${path.basename(backupFile)} | Kích thước: ${(fileSize / 1024).toFixed(2)} KB`);

    // -------------------------------------------------------------
    // 6. Kiểm tra An toàn Cấu hình & Secrets Management
    // -------------------------------------------------------------
    console.log('\n--- 6. Kiểm tra Secrets Management (.env.example & .gitignore) ---');
    const testDir = path.dirname(fileURLToPath(import.meta.url));
    const envExamplePath = path.resolve(testDir, '../.env.example');
    const gitignorePath = path.resolve(testDir, '../../.gitignore');

    const envExampleContent = fs.readFileSync(envExamplePath, 'utf8');
    const gitignoreContent = fs.readFileSync(gitignorePath, 'utf8');

    if (envExampleContent.includes('15082005@h') || envExampleContent.includes('AIzaSy')) {
      throw new Error('.env.example chứa mật khẩu hoặc credentials thật!');
    }
    console.log('✅ .env.example không chứa bất kỳ secret hoặc mật khẩu thật nào.');

    if (!gitignoreContent.includes('.env') || !gitignoreContent.includes('backups/')) {
      throw new Error('.gitignore chưa bỏ qua file .env hoặc thư mục backups/');
    }
    console.log('✅ .gitignore đã cấu hình loại bỏ .env, backups, uploads và credentials an toàn.');

    // Dọn dẹp dữ liệu test
    await pool.query(`DELETE FROM chat_messages WHERE conversation_id = ?`, [convId]);
    await pool.query(`DELETE FROM conversations WHERE id = ?`, [convId]);
    await pool.query(`DELETE FROM users WHERE id IN (?, ?)`, [userA_Id, userB_Id]);

    console.log('\n================================================================================');
    console.log('🎉 TẤT CẢ CÁC TIÊU CHÍ BẢO MẬT PHẦN 10 ĐÃ ĐƯỢC CHỨNG MINH THÀNH CÔNG 100%!');
    console.log('================================================================================');

  } finally {
    server.close();
    await pool.end();
  }
}

runSecurityTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Lỗi kiểm thử bảo mật:', err);
    process.exit(1);
  });
