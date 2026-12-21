import { dbQuery } from '../src/config/mysql';

async function main() {
  console.log('--- Bắt đầu nâng cấp bảng conversations hỗ trợ chuyển đổi Chatbot AI & Cán bộ tư vấn ---');
  try {
    await dbQuery(`ALTER TABLE conversations ADD COLUMN chat_mode ENUM('bot', 'staff') DEFAULT 'bot'`);
    console.log('✅ Đã thêm cột chat_mode vào conversations');
  } catch (e: any) {
    console.log('ℹ️ Cột chat_mode đã tồn tại hoặc bỏ qua:', e.message);
  }

  try {
    await dbQuery(`ALTER TABLE conversations ADD COLUMN assigned_staff_id INT DEFAULT NULL`);
    console.log('✅ Đã thêm cột assigned_staff_id vào conversations');
  } catch (e: any) {
    console.log('ℹ️ Cột assigned_staff_id đã tồn tại hoặc bỏ qua:', e.message);
  }

  try {
    await dbQuery(`ALTER TABLE conversations ADD COLUMN assigned_staff_name VARCHAR(128) DEFAULT NULL`);
    console.log('✅ Đã thêm cột assigned_staff_name vào conversations');
  } catch (e: any) {
    console.log('ℹ️ Cột assigned_staff_name đã tồn tại hoặc bỏ qua:', e.message);
  }

  console.log('--- Hoàn tất cập nhật schema CSDL MySQL ---');
  process.exit(0);
}

main();
