import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(scriptDir, '../.env') });

async function runMigration() {
  console.log('🔄 Đang kết nối tới MySQL Server 8.0 để thực thi Schema Migration...');

  const dbHost = process.env.DB_HOST || 'localhost';
  const connection = await mysql.createConnection({
    host: dbHost,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '15082005@h',
    allowPublicKeyRetrieval: ['localhost', '127.0.0.1', '::1'].includes(dbHost),
    multipleStatements: true
  });

  try {
    const sqlPath = path.resolve(scriptDir, '../../uniad_datndvh.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');

    console.log('📂 Đang thực thi tệp uniad_datndvh.sql (32 bảng nghiệp vụ)...');
    await connection.query(sqlContent);

    // Kiểm tra danh sách bảng đã tạo trong database
    const [rows] = await connection.query('SHOW TABLES FROM `uniad_datndvh`');
    const tableNames = (rows as any[]).map((r) => Object.values(r)[0]);

    console.log(`\n🎉 MIGRATION THÀNH CÔNG! Đã khởi tạo hoàn tất ${tableNames.length} bảng trong MySQL:`);
    tableNames.forEach((t, idx) => {
      console.log(`  ${String(idx + 1).padStart(2, '0')}. ${t}`);
    });

  } catch (error) {
    console.error('❌ Lỗi khi thực thi Migration:', error);
    process.exitCode = 1;
  } finally {
    await connection.end();
  }
}

runMigration();
