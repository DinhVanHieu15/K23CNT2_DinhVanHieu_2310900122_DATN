import { Router } from 'express';
import { pool } from '../config/mysql';

const router = Router();

router.get('/', async (_req, res) => {
  let databaseConnected = false;
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    databaseConnected = true;
  } catch {
    databaseConnected = false;
  }

  const status = databaseConnected ? 'ok' : 'unavailable';
  res.status(!databaseConnected && process.env.NODE_ENV === 'production' ? 503 : 200).json({
    status,
    database: 'MySQL 8.0',
    university: 'DATNDVH',
    timestamp: new Date().toISOString()
  });
});

export default router;
