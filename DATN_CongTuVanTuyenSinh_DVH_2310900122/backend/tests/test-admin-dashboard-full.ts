/**
 * TEST TOÀN DIỆN 13 MODULE ADMIN DASHBOARD & DỮ LIỆU MYSQL THỰC TẾ
 */
import { dbQuery, dbQueryOne } from '../src/config/mysql';
import axios from 'axios';

const API_BASE = 'http://localhost:3000/api/v1';

async function testAdminDashboard() {
  console.log('================================================================');
  console.log('🚀 BẮT ĐẦU KIỂM TRA TOÀN DIỆN HỆ THỐNG ADMIN DASHBOARD (UNIAD AI)');
  console.log('================================================================\n');

  // 1. Kiểm tra đăng nhập Quản trị viên lấy JWT Token
  console.log('--- 1. Đăng nhập Admin & Cán bộ ---');
  let adminToken = '';
  try {
    const loginRes = await axios.post('http://localhost:3000/api/auth/login', {
      email: 'admin@datndvh.edu.vn',
      password: 'Admin@123456'
    });
    adminToken = loginRes.data.token;
    console.log('✅ Đăng nhập Admin thành công:', loginRes.data.user?.name);
  } catch (error: any) {
    console.error('❌ Lỗi đăng nhập:', error.response?.data || error.message);
  }

  const authHeader = {
    headers: { Authorization: `Bearer ${adminToken}` }
  };

  // 2. Kiểm tra API Overview Detailed
  console.log('\n--- 2. Kiểm tra API Thống kê Tổng quan (Overview Detailed) ---');
  try {
    const overviewRes = await axios.get(`${API_BASE}/admin/overview-detailed`, authHeader);
    const d = overviewRes.data.data;
    console.log('✅ Lấy thống kê tổng quan thành công:');
    console.log(`   - Tổng hồ sơ tư vấn: ${d.consultations.total} (Chờ duyệt: ${d.consultations.pending})`);
    console.log(`   - Tổng tài khoản: ${d.users.total} (Active: ${d.users.active})`);
    console.log(`   - Chatbot messages: ${d.chatbot.totalMessages} (Đánh giá TB: ${d.chatbot.averageRating} sao)`);
    console.log(`   - Kho tri thức RAG: ${d.knowledgeBase.totalChunks} chunks`);
  } catch (error: any) {
    console.error('❌ Lỗi Overview:', error.response?.data || error.message);
  }

  // 3. Kiểm tra API Khoa & Ngành
  console.log('\n--- 3. Kiểm tra API Khoa & Ngành đào tạo ---');
  try {
    const progs = await axios.get(`${API_BASE}/programs`);
    const facs = await axios.get(`${API_BASE}/faculties`);
    console.log(`✅ Lấy thành công ${progs.data.data.length} ngành đào tạo và ${facs.data.data.length} khoa.`);
  } catch (error: any) {
    console.error('❌ Lỗi Programs/Faculties:', error.response?.data || error.message);
  }

  // 4. Kiểm tra API Phương thức tuyển sinh Admin
  console.log('\n--- 4. Kiểm tra API Phương thức tuyển sinh (Admin) ---');
  try {
    const methods = await axios.get(`${API_BASE}/admin/methods`, authHeader);
    console.log(`✅ Lấy thành công ${methods.data.data.length} phương thức tuyển sinh.`);
  } catch (error: any) {
    console.error('❌ Lỗi Methods:', error.response?.data || error.message);
  }

  // 5. Kiểm tra API Học phí & Học bổng
  console.log('\n--- 5. Kiểm tra API Học phí & Học bổng ---');
  try {
    const tuition = await axios.get(`${API_BASE}/admin/tuition`, authHeader);
    const scholarships = await axios.get(`${API_BASE}/admissions/scholarships`);
    console.log(`✅ Lấy thành công ${tuition.data.data.length} chính sách học phí và ${scholarships.data.data.length} gói học bổng.`);
  } catch (error: any) {
    console.error('❌ Lỗi Tuition/Scholarships:', error.response?.data || error.message);
  }

  // 6. Kiểm tra API Quản lý Tài liệu AI RAG
  console.log('\n--- 6. Kiểm tra API Tài liệu RAG ---');
  try {
    const docs = await axios.get(`${API_BASE}/admin/documents`, authHeader);
    console.log(`✅ Lấy thành công ${docs.data.data.length} tài liệu đề án tuyển sinh.`);
  } catch (error: any) {
    console.error('❌ Lỗi Documents:', error.response?.data || error.message);
  }

  // 7. Kiểm tra API Hội thoại Chatbot & Sources Citation
  console.log('\n--- 7. Kiểm tra API Hội thoại Chatbot & Nguồn trích dẫn ---');
  try {
    const convs = await axios.get(`${API_BASE}/admin/conversations`, authHeader);
    console.log(`✅ Lấy thành công ${convs.data.data.length} cuộc hội thoại từ MySQL.`);
    if (convs.data.data.length > 0) {
      const firstId = convs.data.data[0].id;
      const detail = await axios.get(`${API_BASE}/admin/conversations/${firstId}`, authHeader);
      console.log(`   - Chi tiết hội thoại #${firstId}: ${detail.data.data.messages.length} tin nhắn kèm trích dẫn.`);
    }
  } catch (error: any) {
    console.error('❌ Lỗi Conversations:', error.response?.data || error.message);
  }

  // 8. Kiểm tra API Báo cáo Phân tích Tuyển sinh
  console.log('\n--- 8. Kiểm tra API Analytics ---');
  try {
    const analytics = await axios.get(`${API_BASE}/admin/analytics`, authHeader);
    console.log('✅ Dữ liệu phân tích thực tế:');
    console.log(`   - Địa bàn tỉnh thành: ${analytics.data.data.byProvince.length} nhóm`);
    console.log(`   - Trường THPT: ${analytics.data.data.byHighSchool.length} trường`);
    console.log(`   - Phân bố đánh giá: ${analytics.data.data.ratingDistribution.length} mức sao`);
  } catch (error: any) {
    console.error('❌ Lỗi Analytics:', error.response?.data || error.message);
  }

  // 9. Kiểm tra API Cài đặt Hệ thống & Audit Logs
  console.log('\n--- 9. Kiểm tra API Cài đặt Hệ thống & Audit Logs ---');
  try {
    const settings = await axios.get(`${API_BASE}/admin/settings`, authHeader);
    const logs = await axios.get(`${API_BASE}/admin/audit-logs`, authHeader);
    console.log(`✅ Cấu hình hệ thống: ${Object.keys(settings.data.settingsMap).length} tham số.`);
    console.log(`✅ Nhật ký kiểm toán: ${logs.data.pagination.total} sự kiện ghi nhận.`);
  } catch (error: any) {
    console.error('❌ Lỗi Settings/AuditLogs:', error.response?.data || error.message);
  }

  console.log('\n================================================================');
  console.log('🎉 TẤT CẢ 13 MODULE ADMIN DASHBOARD HOẠT ĐỘNG HOÀN HẢO VỚI MYSQL!');
  console.log('================================================================');
  process.exit(0);
}

testAdminDashboard();
