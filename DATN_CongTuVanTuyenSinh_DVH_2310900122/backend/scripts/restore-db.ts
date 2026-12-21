/**
 * Kịch bản Phục hồi Cơ sở dữ liệu MySQL 8.0 (Database Restore Script)
 * Dự án: UniAd AI — Đại học DATNDVH
 * Đinh Văn Hiếu - 2310900122
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(scriptDir, '../.env') });

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = Number(process.env.DB_PORT) || 3306;
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'uniad_datndvh';
const BACKUP_DIR = path.resolve(scriptDir, '../../backups');

async function restoreDatabase(targetFilePath?: string) {
  let fileToRestore = targetFilePath;

  if (!fileToRestore) {
    if (!fs.existsSync(BACKUP_DIR)) {
      throw new Error(`Thư mục sao lưu không tồn tại: ${BACKUP_DIR}`);
    }
    const files = fs.readdirSync(BACKUP_DIR).filter((f) => f.startsWith('backup_') && f.endsWith('.sql'));
    if (files.length === 0) {
      throw new Error('Không tìm thấy bản sao lưu nào trong thư mục backups/');
    }
    // Lấy bản backup mới nhất
    files.sort((a, b) => fs.statSync(path.join(BACKUP_DIR, b)).mtimeMs - fs.statSync(path.join(BACKUP_DIR, a)).mtimeMs);
    fileToRestore = path.join(BACKUP_DIR, files[0]);
  }

  console.log(`🔄 Đang phục hồi cơ sở dữ liệu từ: ${fileToRestore}...`);

  const connection = await mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    allowPublicKeyRetrieval: ['localhost', '127.0.0.1', '::1'].includes(DB_HOST),
    multipleStatements: true
  });

  try {
    const sqlContent = fs.readFileSync(fileToRestore, 'utf8');
    await connection.query(sqlContent);

    const [tables] = await connection.query<any[]>('SHOW FULL TABLES WHERE Table_type = "BASE TABLE"');
    console.log(`✅ Phục hồi thành công! Tổng số bảng hoạt động sau phục hồi: ${tables.length}`);
    return true;
  } finally {
    await connection.end();
  }
}

if (process.argv[1]?.includes('restore-db')) {
  const customFile = process.argv[2];
  restoreDatabase(customFile)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Thất bại khi phục hồi database:', err);
      process.exit(1);
    });
}

export { restoreDatabase };
