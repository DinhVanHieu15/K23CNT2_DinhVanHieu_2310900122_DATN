import { Request, Response } from 'express';
import { dbQuery, dbQueryOne } from '../config/mysql';
import { sendInternalServerError } from '../httpErrors';
import { logAuditEvent } from './adminController';

/**
 * Lấy danh sách tin tức tuyển sinh của Đại học DATNDVH có phân trang
 */
export async function getNewsArticles(req: Request, res: Response) {
  try {
    const { categorySlug, limit = 10, page = 1 } = req.query;
    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(100, Math.max(1, Number(limit)));
    const offset = (pageNum - 1) * limitNum;

    let countSql = `SELECT COUNT(*) as count FROM news_articles na JOIN news_categories nc ON na.category_id = nc.id WHERE na.is_published = 1`;
    let sql = `
      SELECT na.id, na.title, na.slug, na.thumbnail_url, na.summary, na.published_at,
             nc.name as category_name, nc.slug as category_slug
      FROM news_articles na
      JOIN news_categories nc ON na.category_id = nc.id
      WHERE na.is_published = 1
    `;
    const params: any[] = [];
    const countParams: any[] = [];

    if (categorySlug && typeof categorySlug === 'string') {
      sql += ` AND nc.slug = ?`;
      countSql += ` AND nc.slug = ?`;
      params.push(categorySlug);
      countParams.push(categorySlug);
    }

    sql += ` ORDER BY na.published_at DESC LIMIT ? OFFSET ?`;
    params.push(limitNum, offset);

    const [articles, totalCount] = await Promise.all([
      dbQuery<any[]>(sql, params),
      dbQueryOne<{ count: number }>(countSql, countParams)
    ]);

    const total = totalCount?.count || 0;

    return res.json({
      success: true,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      },
      data: articles
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy danh sách tin tức tuyển sinh');
  }
}

/**
 * Xem chi tiết bài viết tin tức theo Slug
 */
export async function getNewsDetail(req: Request, res: Response) {
  const { slug } = req.params;
  try {
    const article = await dbQueryOne(
      `SELECT na.*, nc.name as category_name, nc.slug as category_slug, u.full_name as author_name
       FROM news_articles na
       JOIN news_categories nc ON na.category_id = nc.id
       LEFT JOIN users u ON na.author_id = u.id
       WHERE na.slug = ? AND na.is_published = 1`,
      [slug]
    );

    if (!article) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy bài viết.' });
    }

    return res.json({ success: true, data: article });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy chi tiết tin tức');
  }
}

/**
 * Lấy danh sách câu hỏi thường gặp FAQ tuyển sinh
 */
export async function getFaqs(req: Request, res: Response) {
  try {
    const { category } = req.query;
    let sql = `SELECT id, question, answer, category, display_order FROM faqs WHERE is_active = 1`;
    const params: any[] = [];

    if (category && typeof category === 'string') {
      sql += ` AND category = ?`;
      params.push(category);
    }

    sql += ` ORDER BY display_order ASC, id ASC`;
    const faqs = await dbQuery(sql, params);

    return res.json({ success: true, data: faqs });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy danh sách câu hỏi FAQ');
  }
}

// =============================================================================
// CRUD OPERATIONS FOR NEWS & FAQS (ADMIN & EDITOR)
// =============================================================================

export async function createNewsArticle(req: Request, res: Response) {
  try {
    const { title, slug, categoryId, summary, content, thumbnailUrl, isPublished } = req.body;
    if (!title || !slug) {
      return res.status(400).json({ success: false, message: 'Tiêu đề và đường dẫn slug là bắt buộc.' });
    }

    const authorId = (req as any).user?.id || 1;
    const result = await dbQuery<any>(
      `INSERT INTO news_articles (category_id, author_id, title, slug, summary, content, thumbnail_url, is_published, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [categoryId || 1, authorId, title, slug, summary || '', content || '', thumbnailUrl || null, isPublished ?? 1]
    );

    const newId = result.insertId;
    await logAuditEvent(authorId, 'CREATE', 'news_article', String(newId), `Tạo tin tức: ${title}`, req.ip);

    return res.status(201).json({ success: true, message: 'Tạo bài viết tin tức thành công!', id: newId });
  } catch (error) {
    return sendInternalServerError(res, error, 'Tạo bài viết mới');
  }
}

export async function updateNewsArticle(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const { title, summary, content, thumbnailUrl, isPublished } = req.body;

    await dbQuery(
      `UPDATE news_articles SET 
         title = COALESCE(?, title),
         summary = COALESCE(?, summary),
         content = COALESCE(?, content),
         thumbnail_url = COALESCE(?, thumbnail_url),
         is_published = COALESCE(?, is_published)
       WHERE id = ?`,
      [title, summary, content, thumbnailUrl, isPublished, id]
    );

    await logAuditEvent((req as any).user?.id, 'UPDATE', 'news_article', String(id), `Cập nhật tin tức ID: ${id}`, req.ip);
    return res.json({ success: true, message: 'Cập nhật bài viết thành công!' });
  } catch (error) {
    return sendInternalServerError(res, error, 'Cập nhật tin tức');
  }
}

export async function deleteNewsArticle(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    await dbQuery('UPDATE news_articles SET is_published = 0 WHERE id = ?', [id]);
    await logAuditEvent((req as any).user?.id, 'DELETE', 'news_article', String(id), `Gỡ bài viết ID: ${id}`, req.ip);
    return res.json({ success: true, message: 'Đã gỡ bài viết thành công!' });
  } catch (error) {
    return sendInternalServerError(res, error, 'Xóa tin tức');
  }
}

export async function createFaq(req: Request, res: Response) {
  try {
    const { question, answer, category, displayOrder } = req.body;
    if (!question || !answer) {
      return res.status(400).json({ success: false, message: 'Câu hỏi và câu trả lời là bắt buộc.' });
    }

    const result = await dbQuery<any>(
      `INSERT INTO faqs (question, answer, category, display_order, is_active)
       VALUES (?, ?, ?, ?, 1)`,
      [question, answer, category || 'Chung', Number(displayOrder) || 0]
    );

    const newId = result.insertId;
    await logAuditEvent((req as any).user?.id, 'CREATE', 'faq', String(newId), `Tạo FAQ: ${question.slice(0, 50)}...`, req.ip);

    return res.status(201).json({ success: true, message: 'Thêm câu hỏi FAQ thành công!', id: newId });
  } catch (error) {
    return sendInternalServerError(res, error, 'Thêm câu hỏi FAQ mới');
  }
}

export async function updateFaq(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const { question, answer, category, displayOrder, isActive } = req.body;

    await dbQuery(
      `UPDATE faqs SET 
         question = COALESCE(?, question),
         answer = COALESCE(?, answer),
         category = COALESCE(?, category),
         display_order = COALESCE(?, display_order),
         is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [question, answer, category, displayOrder, isActive, id]
    );

    await logAuditEvent((req as any).user?.id, 'UPDATE', 'faq', String(id), `Cập nhật FAQ ID: ${id}`, req.ip);
    return res.json({ success: true, message: 'Cập nhật FAQ thành công!' });
  } catch (error) {
    return sendInternalServerError(res, error, 'Cập nhật FAQ');
  }
}

export async function deleteFaq(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    await dbQuery('UPDATE faqs SET is_active = 0 WHERE id = ?', [id]);
    await logAuditEvent((req as any).user?.id, 'DELETE', 'faq', String(id), `Khóa FAQ ID: ${id}`, req.ip);
    return res.json({ success: true, message: 'Đã ẩn câu hỏi FAQ thành công!' });
  } catch (error) {
    return sendInternalServerError(res, error, 'Xóa FAQ');
  }
}
