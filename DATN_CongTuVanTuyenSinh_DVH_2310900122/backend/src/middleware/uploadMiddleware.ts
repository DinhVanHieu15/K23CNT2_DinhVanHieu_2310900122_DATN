import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import multer, { FileFilterCallback } from 'multer';
import { Request, Response, NextFunction } from 'express';

// Đường dẫn lưu trữ tệp tin an toàn trong thư mục backend/uploads/
const UPLOADS_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');
const DOCUMENTS_DIR = path.join(UPLOADS_ROOT, 'documents');
const IMAGES_DIR = path.join(UPLOADS_ROOT, 'images');

// Đảm bảo các thư mục upload tồn tại
[UPLOADS_ROOT, DOCUMENTS_DIR, IMAGES_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Danh sách các định dạng MIME và đuôi file hợp lệ được phép upload
const ALLOWED_DOCUMENT_MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'text/plain'
]);

const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp'
]);

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx', '.doc', '.txt', '.jpg', '.jpeg', '.png', '.webp']);

// Cấu hình Multer Storage với tên tệp ngẫu nhiên và an toàn (chống Path Traversal)
const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
      cb(null, IMAGES_DIR);
    } else {
      cb(null, DOCUMENTS_DIR);
    }
  },
  filename: (_req, file, cb) => {
    const rawExt = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(rawExt) ? rawExt : '.bin';
    const uniqueName = `${crypto.randomUUID()}${safeExt}`;
    cb(null, uniqueName);
  }
});

// Bộ lọc tệp tin (File Filter) kiểm tra MIME type & Extension
const fileFilter = (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const isValidMime = ALLOWED_DOCUMENT_MIMES.has(file.mimetype) || ALLOWED_IMAGE_MIMES.has(file.mimetype);
  const isValidExt = ALLOWED_EXTENSIONS.has(ext);

  if (!isValidMime || !isValidExt) {
    return cb(new Error('Định dạng tệp không được hỗ trợ. Chỉ chấp nhận PDF, DOCX, TXT, PNG, JPG, WEBP.'));
  }

  // Chống tên file độc hại có chứa null byte hoặc ký tự điều khiển
  if (file.originalname.includes('\0') || file.originalname.includes('..')) {
    return cb(new Error('Tên tệp không hợp lệ do chứa ký tự độc hại.'));
  }

  cb(null, true);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // Giới hạn tối đa 10 MB theo chuẩn Section 10
    files: 1
  }
});

/**
 * Middleware bắt lỗi upload của Multer (quá dung lượng, sai định dạng)
 */
export function handleUploadError(err: any, _req: Request, res: Response, next: NextFunction) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'Dung lượng tệp vượt quá giới hạn cho phép (Tối đa 10MB).'
      });
    }
    return res.status(400).json({
      success: false,
      message: `Lỗi tải tệp lên: ${err.message}`
    });
  }

  if (err && err.message) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  return next(err);
}
