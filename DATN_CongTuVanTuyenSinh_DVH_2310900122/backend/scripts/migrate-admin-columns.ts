import { dbQuery } from '../src/config/mysql';

async function migrate() {
  console.log('--- Đang cập nhật schema cho bảng programs và tuition_policies ---');
  try {
    await dbQuery('ALTER TABLE programs ADD COLUMN quota INT DEFAULT 120');
    console.log('✅ Đã thêm cột quota vào bảng programs');
  } catch (e: any) {
    console.log('ℹ️ Cột quota đã tồn tại hoặc bỏ qua:', e.message);
  }

  try {
    await dbQuery('ALTER TABLE programs ADD COLUMN benchmark_score DECIMAL(4,2) DEFAULT 21.5');
    console.log('✅ Đã thêm cột benchmark_score vào bảng programs');
  } catch (e: any) {
    console.log('ℹ️ Cột benchmark_score đã tồn tại hoặc bỏ qua:', e.message);
  }

  try {
    await dbQuery('ALTER TABLE tuition_policies ADD COLUMN credits_per_year INT DEFAULT 30');
    console.log('✅ Đã thêm cột credits_per_year vào bảng tuition_policies');
  } catch (e: any) {
    console.log('ℹ️ Cột credits_per_year đã tồn tại hoặc bỏ qua:', e.message);
  }

  try {
    await dbQuery('ALTER TABLE tuition_policies ADD COLUMN estimated_annual_fee BIGINT DEFAULT 19500000');
    console.log('✅ Đã thêm cột estimated_annual_fee vào bảng tuition_policies');
  } catch (e: any) {
    console.log('ℹ️ Cột estimated_annual_fee đã tồn tại hoặc bỏ qua:', e.message);
  }

  try {
    await dbQuery('ALTER TABLE tuition_policies ADD COLUMN notes TEXT');
    console.log('✅ Đã thêm cột notes vào bảng tuition_policies');
  } catch (e: any) {
    console.log('ℹ️ Cột notes đã tồn tại hoặc bỏ qua:', e.message);
  }

  // Populate sample tuition policies if table is empty
  const countRes = await dbQuery<any[]>('SELECT COUNT(*) as count FROM tuition_policies');
  if (countRes[0]?.count === 0) {
    await dbQuery(`
      INSERT INTO tuition_policies (program_id, admission_year_id, tuition_per_semester, tuition_per_credit, credits_per_year, estimated_annual_fee, notes)
      VALUES 
        (1, 1, 9750000, 650000, 30, 19500000, 'Ngành CNTT định mức chuẩn 2026'),
        (2, 1, 11000000, 720000, 30, 21600000, 'Ngành AI & Khoa học Dữ liệu chất lượng cao')
    `);
    console.log('✅ Đã khởi tạo dữ liệu mẫu chính sách học phí 2026.');
  }

  console.log('--- Hoàn tất nâng cấp schema MySQL ---');
  process.exit(0);
}

migrate();
