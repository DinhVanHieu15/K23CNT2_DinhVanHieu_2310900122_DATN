import mysql, { Pool, PoolOptions } from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
dotenv.config({ path: path.join(projectRoot, '.env') });

const dbHost = process.env.DB_HOST || 'localhost';
const isLocalDb = ['localhost', '127.0.0.1', '::1'].includes(dbHost);

const poolConfig: PoolOptions = {
  host: dbHost,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '15082005@h',
  database: process.env.DB_NAME || 'uniad_datndvh',
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL
    ? process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true'
    : isLocalDb,
  waitForConnections: true,
  connectionLimit: 15,
  maxIdle: 10,
  idleTimeout: 60000,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  charset: 'utf8mb4'
};

export const pool: Pool = mysql.createPool(poolConfig);

/**
 * Thực thi câu lệnh SQL với Prepared Statement an toàn chống SQL Injection
 */
export async function dbQuery<T = any>(sql: string, params?: any[]): Promise<T> {
  const [results] = await pool.execute(sql, params);
  return results as T;
}

/**
 * Lấy 1 bản ghi duy nhất
 */
export async function dbQueryOne<T = any>(sql: string, params?: any[]): Promise<T | null> {
  const [results] = await pool.execute(sql, params);
  const rows = results as any[];
  return rows.length > 0 ? (rows[0] as T) : null;
}

/**
 * Kiểm tra kết nối MySQL khi khởi động server
 */
export async function testMySQLConnection(): Promise<boolean> {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT VERSION() as version, DATABASE() as db');
    const info = (rows as any[])[0];
    console.log(`✅ [MySQL Server 8.0] Kết nối thành công! Phiên bản: ${info.version} | Database: ${info.db}`);
    connection.release();
    return true;
  } catch (error: any) {
    console.error('❌ [MySQL Server 8.0] Lỗi kết nối cơ sở dữ liệu:', error.message);
    return false;
  }
}
