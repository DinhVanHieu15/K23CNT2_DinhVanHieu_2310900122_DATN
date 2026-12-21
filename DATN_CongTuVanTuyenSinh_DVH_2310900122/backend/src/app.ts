import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { env } from './config/env';
import { sendInternalServerError } from './httpErrors';
import { testMySQLConnection } from './config/mysql';
import { apiV1Router, legacyRootRouter, healthRoutes } from './routes/index';
import { generalLimiter } from './middleware/rateLimiter';
import { csrfProtection } from './middleware/csrfProtection';

dotenv.config();

const app = express();
app.set('trust proxy', env.isProduction ? 1 : false);
app.use(helmet({
  hsts: env.isProduction ? { maxAge: 31_536_000, includeSubDomains: false } : false,
  contentSecurityPolicy: false, // Để Vite client và hình ảnh trường tải linh hoạt
  crossOriginEmbedderPolicy: false
}));
app.use((req, res, next) => {
  if (!env.isProduction || req.secure) return next();
  const target = new URL(req.originalUrl, env.publicUrl);
  if (target.origin !== env.publicUrl) return res.sendStatus(400);
  return res.redirect(308, target.toString());
});
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || env.corsAllowedOrigins.includes(origin)) return callback(null, true);
    if (process.env.NODE_ENV !== 'production' && origin && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origin is not allowed by CORS.'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Requested-With'],
  credentials: true
}));
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Middleware Bảo vệ Phần 10: Giới hạn tần suất & CSRF Protection
app.use('/api', generalLimiter);
app.use('/api/v1', csrfProtection);

app.use(legacyRootRouter);
app.use('/api/health', healthRoutes);
app.use('/api/v1', apiV1Router);

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const frontendDistDir = path.resolve(backendRoot, '../frontend/dist');
const uploadsDir = path.join(backendRoot, 'uploads');

// Phục vụ tệp tải lên công khai với cấu hình chống duyệt thư mục
app.use('/uploads', express.static(uploadsDir, { dotfiles: 'ignore', index: false }));
if (fs.existsSync(frontendDistDir)) {
  app.use(express.static(frontendDistDir));
}
app.get(/^(?!\/api(?:\/|$)).*/, (_req, res, next) => {
  const indexHtml = path.join(frontendDistDir, 'index.html');
  if (!fs.existsSync(indexHtml)) {
    return res.json({ success: true, message: 'UniAd AI Backend API is running.' });
  }
  return res.sendFile(indexHtml, (error) => {
    if (error) next(error);
  });
});

app.use((error: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (res.headersSent) return next(error);
  if (error instanceof Error && error.message === 'Origin is not allowed by CORS.') {
    return res.status(403).json({ success: false, message: 'Origin is not allowed.' });
  }
  return sendInternalServerError(res, error, 'Unhandled request');
});

export async function startServer() {
  const connected = await testMySQLConnection();
  if (!connected && env.isProduction) throw new Error('MySQL connection is required in production.');
  app.listen(env.port, '0.0.0.0', () => {
    console.log(`[UniAd] Server running at http://localhost:${env.port}`);
  });
}

export { app };
export default app;
