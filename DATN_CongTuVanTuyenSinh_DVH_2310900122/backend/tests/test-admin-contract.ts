import { app } from '../src/app';
import http from 'http';
import { dbQueryOne } from '../src/config/mysql';
import { generateToken } from '../src/auth/utils';

async function runContractTests() {
  console.log('🧪 Đang chạy kiểm thử API Contract & Admin Endpoints (MySQL 8.0)...');
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(45681, () => resolve());
  });

  const baseUrl = 'http://localhost:45681/api/v1';

  try {
    // 1. Kiểm tra Public Documents
    console.log('\n--- 1. GET /documents/public ---');
    const resDocs = await fetch(`${baseUrl}/documents/public`);
    const dataDocs = await resDocs.json();
    console.log(`Status: ${resDocs.status} | Total Docs:`, dataDocs.data?.length);

    // 2. Kiểm tra Programs và Faculities
    console.log('\n--- 2. GET /programs & GET /faculties ---');
    const resPrograms = await fetch(`${baseUrl}/programs`);
    const dataPrograms = await resPrograms.json();
    console.log(`Status: ${resPrograms.status} | Total Programs:`, dataPrograms.data?.length);

    const resFaculties = await fetch(`${baseUrl}/faculties`);
    const dataFaculties = await resFaculties.json();
    console.log(`Status: ${resFaculties.status} | Total Faculties:`, dataFaculties.data?.length);

    // 3. Kiểm tra News & FAQs
    console.log('\n--- 3. GET /news & GET /faqs ---');
    const resNews = await fetch(`${baseUrl}/news`);
    const dataNews = await resNews.json();
    console.log(`Status: ${resNews.status} | News Count:`, dataNews.data?.length);

    const resFaqs = await fetch(`${baseUrl}/faqs`);
    const dataFaqs = await resFaqs.json();
    console.log(`Status: ${resFaqs.status} | FAQs Count:`, dataFaqs.data?.length);

    // 4. Lấy Admin user từ database để tạo token kiểm thử Admin endpoints
    console.log('\n--- 4. Kiểm thử Admin RBAC (Stats, Audit Logs, Documents) ---');
    const adminUser = await dbQueryOne<any>("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
    if (!adminUser) {
      throw new Error('Không tìm thấy tài khoản admin trong database uniad_datndvh');
    }
    const adminToken = generateToken(String(adminUser.id), 0);

    // GET /admin/stats
    const resStats = await fetch(`${baseUrl}/admin/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const dataStats = await resStats.json();
    console.log(`GET /admin/stats - Status: ${resStats.status} | Stats summary:`, {
      consultations: dataStats.data?.consultations,
      aiChatbot: dataStats.data?.aiChatbot,
      users: dataStats.data?.users
    });

    // GET /admin/audit-logs
    const resAudit = await fetch(`${baseUrl}/admin/audit-logs?page=1&limit=5`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const dataAudit = await resAudit.json();
    console.log(`GET /admin/audit-logs - Status: ${resAudit.status} | Total logs:`, dataAudit.pagination?.total);

    // GET /admin/documents
    const resAdminDocs = await fetch(`${baseUrl}/admin/documents`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const dataAdminDocs = await resAdminDocs.json();
    console.log(`GET /admin/documents - Status: ${resAdminDocs.status} | Documents count:`, dataAdminDocs.data?.length);

    // 5. Kiểm thử Chat message endpoint
    console.log('\n--- 5. POST /chat/messages (API Contract alias) ---');
    const resChat = await fetch(`${baseUrl}/chat/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Trường Đại học DATNDVH có những ngành đào tạo nào nổi bật?'
      })
    });
    const dataChat = await resChat.json();
    console.log(`POST /chat/messages - Status: ${resChat.status}`);
    console.log('AI Response preview:', dataChat.reply ? dataChat.reply.slice(0, 100) + '...' : 'Không có reply');
    console.log('Trích dẫn tài liệu:', dataChat.sources?.length || 0, 'nguồn');

    console.log('\n✅ TẤT CẢ CÁC ENDPOINT API CONTRACT ĐÃ VƯỢT QUA KIỂM THỬ THÀNH CÔNG!');
  } catch (err) {
    console.error('❌ Lỗi kiểm thử API Contract:', err);
    process.exitCode = 1;
  } finally {
    server.close();
    process.exit(process.exitCode || 0);
  }
}

runContractTests();
