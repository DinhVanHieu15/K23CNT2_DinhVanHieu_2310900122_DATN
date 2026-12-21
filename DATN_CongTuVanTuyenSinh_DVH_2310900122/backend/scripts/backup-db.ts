/**
 * Kịch bản Sao lưu Cơ sở dữ liệu MySQL 8.0 (Database Backup Script)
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

async function performBackup() {
  console.log(`📦 Đang khởi động tiến trình sao lưu cơ sở dữ liệu: ${DB_NAME}...`);

  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }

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
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFileName = `backup_${DB_NAME}_${timestamp}.sql`;
    const backupFilePath = path.join(BACKUP_DIR, backupFileName);

    let sqlDump = `-- UniAd AI MySQL 8.0 Database Backup\n`;
    sqlDump += `-- Database: ${DB_NAME}\n`;
    sqlDump += `-- Timestamp: ${new Date().toISOString()}\n`;
    sqlDump += `-- Tác giả: Đinh Văn Hiếu - MSV: 2310900122 - K23CNT2\n\n`;
    sqlDump += `SET FOREIGN_KEY_CHECKS = 0;\n\n`;

    // 1. Lấy danh sách tất cả các bảng
    const [tables] = await connection.query<any[]>('SHOW FULL TABLES WHERE Table_type = "BASE TABLE"');
    const tableNames: string[] = tables.map((row) => Object.values(row)[0] as string);

    console.log(`📋 Tìm thấy ${tableNames.length} bảng dữ liệu nghiệp vụ.`);

    for (const tableName of tableNames) {
      // 2. Xuất cấu trúc CREATE TABLE
      const [createRes] = await connection.query<any[]>(`SHOW CREATE TABLE \`${tableName}\``);
      const createTableSql = createRes[0]['Create Table'];
      sqlDump += `-- Table structure for table \`${tableName}\`\n`;
      sqlDump += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
      sqlDump += `${createTableSql};\n\n`;

      // 3. Xuất dữ liệu bảng
      const [rows] = await connection.query<any[]>(`SELECT * FROM \`${tableName}\``);
      if (rows.length > 0) {
        sqlDump += `-- Dumping data for table \`${tableName}\` (${rows.length} rows)\n`;
        for (const row of rows) {
          const keys = Object.keys(row).map((k) => `\`${k}\``).join(', ');
          const values = Object.values(row).map((val) => {
            if (val === null) return 'NULL';
            if (typeof val === 'number') return val;
            if (val instanceof Date) return `'${val.toISOString().slice(0, 19).replace('T', ' ')}'`;
            if (typeof val === 'boolean') return val ? 1 : 0;
            if (Buffer.isBuffer(val)) return `0x${val.toString('hex')}`;
            return `'${String(val).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
          }).join(', ');
          sqlDump += `INSERT INTO \`${tableName}\` (${keys}) VALUES (${values});\n`;
        }
        sqlDump += `\n`;
      }
    }

    sqlDump += `SET FOREIGN_KEY_CHECKS = 1;\n`;

    fs.writeFileSync(backupFilePath, sqlDump, 'utf8');
    const stats = fs.statSync(backupFilePath);
    const sizeKb = (stats.size / 1024).toFixed(2);

    console.log(`✅ Sao lưu thành công!`);
    console.log(`📁 Đường dẫn tệp: ${backupFilePath}`);
    console.log(`📊 Dung lượng sao lưu: ${sizeKb} KB`);

    // Dọn dẹp bản backup cũ (chỉ giữ lại 10 bản gần nhất)
    const files = fs.readdirSync(BACKUP_DIR).filter((f) => f.startsWith('backup_') && f.endsWith('.sql'));
    if (files.length > 10) {
      files.sort((a, b) => fs.statSync(path.join(BACKUP_DIR, a)).mtimeMs - fs.statSync(path.join(BACKUP_DIR, b)).mtimeMs);
      const toDelete = files.slice(0, files.length - 10);
      toDelete.forEach((f) => fs.unlinkSync(path.join(BACKUP_DIR, f)));
      console.log(`🧹 Đã dọn dẹp ${toDelete.length} bản sao lưu cũ theo chính sách lưu trữ.`);
    }

    return backupFilePath;
  } finally {
    await connection.end();
  }
}

if (process.argv[1]?.includes('backup-db')) {
  performBackup()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Thất bại khi sao lưu database:', err);
      process.exit(1);
    });
}

export { performBackup };
