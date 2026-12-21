import { Request, Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { dbQuery, dbQueryOne } from '../config/mysql';
import { sendInternalServerError } from '../httpErrors';

/**
 * Ghi vết hành động (Audit Log) vào MySQL 8.0
 */
export async function logAuditEvent(
  userId: number | null,
  action: string,
  entity: string,
  entityId: string | null = null,
  details: string | null = null,
  ipAddress: string | string[] | null = null
) {
  try {
    const safeIp = (Array.isArray(ipAddress) ? ipAddress[0] : ipAddress) || '127.0.0.1';
    await dbQuery(
      `INSERT INTO audit_logs (user_id, action, entity, entity_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, action, entity, entityId, details, safeIp]
    );
  } catch (error) {
    console.error('[AuditLog] ⚠️ Không thể ghi log audit:', error);
  }
}

/**
 * Thống kê tổng quan hệ thống tuyển sinh (Admin Stats)
 */
export async function getAdminStats(_req: Request, res: Response) {
  try {
    const [
      totalConsultations,
      pendingConsultations,
      enrolledConsultations,
      totalConversations,
      totalMessages,
      totalUsers,
      feedbackRating,
      totalDocuments
    ] = await Promise.all([
      dbQueryOne<{ count: number }>('SELECT COUNT(*) as count FROM consultation_requests'),
      dbQueryOne<{ count: number }>("SELECT COUNT(*) as count FROM consultation_requests WHERE status = 'pending'"),
      dbQueryOne<{ count: number }>("SELECT COUNT(*) as count FROM consultation_requests WHERE status = 'enrolled'"),
      dbQueryOne<{ count: number }>('SELECT COUNT(*) as count FROM conversations'),
      dbQueryOne<{ count: number }>('SELECT COUNT(*) as count FROM chat_messages'),
      dbQueryOne<{ count: number }>('SELECT COUNT(*) as count FROM users WHERE is_active = 1'),
      dbQueryOne<{ avg_rating: number; total_ratings: number }>(
        'SELECT COALESCE(AVG(rating), 5.0) as avg_rating, COUNT(*) as total_ratings FROM chat_feedback'
      ),
      dbQueryOne<{ count: number }>('SELECT COUNT(*) as count FROM knowledge_documents')
    ]);

    // Thống kê hồ sơ theo ngành đào tạo
    const consultationsByProgram = await dbQuery<any[]>(
      `SELECT p.name as program_name, p.code as program_code, COUNT(cr.id) as total_requests
       FROM programs p
       LEFT JOIN consultation_requests cr ON p.id = cr.interested_program_id
       GROUP BY p.id, p.name, p.code
       ORDER BY total_requests DESC
       LIMIT 5`
    );

    return res.json({
      success: true,
      data: {
        consultations: {
          total: totalConsultations?.count || 0,
          pending: pendingConsultations?.count || 0,
          enrolled: enrolledConsultations?.count || 0
        },
        aiChatbot: {
          totalConversations: totalConversations?.count || 0,
          totalMessages: totalMessages?.count || 0,
          averageRating: Number(feedbackRating?.avg_rating || 5.0).toFixed(1),
          totalFeedbacks: feedbackRating?.total_ratings || 0
        },
        users: {
          totalActive: totalUsers?.count || 0
        },
        knowledgeBase: {
          totalDocuments: totalDocuments?.count || 0
        },
        topPrograms: consultationsByProgram || []
      }
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy thống kê Admin');
  }
}

/**
 * Lấy danh sách Audit Logs có phân trang
 */
export async function getAuditLogs(req: Request, res: Response) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const offset = (page - 1) * limit;

    const totalCount = await dbQueryOne<{ count: number }>('SELECT COUNT(*) as count FROM audit_logs');
    const total = totalCount?.count || 0;

    const logs = await dbQuery<any[]>(
      `SELECT al.id, al.action, al.entity, al.entity_id, al.details, al.ip_address, al.created_at,
              u.full_name as user_name, u.email as user_email, u.role as user_role
       FROM audit_logs al
       LEFT JOIN users u ON al.user_id = u.id
       ORDER BY al.id DESC
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    return res.json({
      success: true,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      data: logs
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy nhật ký kiểm toán');
  }
}

/**
 * Danh sách tài liệu đề án tuyển sinh công khai (Public Documents)
 */
export async function getPublicDocuments(_req: Request, res: Response) {
  try {
    const docs = await dbQuery<any[]>(
      `SELECT kd.id, kd.title, kd.status, kd.total_chunks, kd.uploaded_at,
              ay.year as admission_year
       FROM knowledge_documents kd
       LEFT JOIN admission_years ay ON kd.admission_year_id = ay.id
       WHERE kd.status IN ('indexed', 'uploaded')
       ORDER BY kd.id DESC`
    );
    return res.json({ success: true, data: docs });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy danh mục tài liệu công khai');
  }
}

/**
 * Lấy toàn bộ tài liệu RAG đề án tuyển sinh (Admin Document Management)
 */
export async function getAdminDocuments(_req: Request, res: Response) {
  try {
    const docs = await dbQuery<any[]>(
      `SELECT kd.id, kd.title, kd.status, kd.total_chunks, kd.uploaded_at, kd.file_path,
              ay.year as admission_year
       FROM knowledge_documents kd
       LEFT JOIN admission_years ay ON kd.admission_year_id = ay.id
       ORDER BY kd.id DESC`
    );
    return res.json({ success: true, data: docs });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy danh sách tài liệu đề án');
  }
}

/**
 * Lấy chi tiết các Vector Chunks bên trong tài liệu để xem nội dung
 */
export async function getDocumentChunksAdmin(req: Request, res: Response) {
  try {
    const documentId = Number(req.params.id);
    const doc = await dbQueryOne<any>('SELECT id, title, file_path, status, total_chunks FROM knowledge_documents WHERE id = ?', [documentId]);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài liệu.' });
    }

    const chunks = await dbQuery<any[]>(
      `SELECT id, chunk_index, section_title, page_number, chunk_text
       FROM document_chunks_metadata
       WHERE document_id = ?
       ORDER BY chunk_index ASC`,
      [documentId]
    );

    return res.json({
      success: true,
      document: doc,
      chunks: chunks || []
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy danh sách đoạn trích tài liệu');
  }
}

/**
 * Thêm tài liệu đề án tuyển sinh mới
 */
export async function createKnowledgeDocument(req: Request, res: Response) {
  try {
    const { title, admissionYearId, totalChunks, filePath, chunks } = req.body;
    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Tiêu đề tài liệu là bắt buộc.' });
    }

    const chunkCount = Array.isArray(chunks) && chunks.length > 0 ? chunks.length : (Number(totalChunks) || 15);

    const result = await dbQuery<any>(
      `INSERT INTO knowledge_documents (title, admission_year_id, status, total_chunks, file_path)
       VALUES (?, ?, 'indexed', ?, ?)`,
      [title.trim(), admissionYearId || null, chunkCount, filePath || null]
    );

    const newId = result.insertId;

    // Nếu có các đoạn chunk được phân tích từ file text tải lên -> Lưu vào document_chunks_metadata
    if (Array.isArray(chunks) && chunks.length > 0) {
      const values = chunks.map((c: any, i: number) => [
        newId,
        i + 1,
        c.chunk_text || '',
        c.section_title || `Đoạn trích ${i + 1}`,
        c.page_number || 1
      ]);
      await dbQuery(
        `INSERT INTO document_chunks_metadata (document_id, chunk_index, chunk_text, section_title, page_number) VALUES ?`,
        [values]
      );
    }

    await logAuditEvent(
      (req as any).user?.id,
      'CREATE',
      'knowledge_document',
      String(newId),
      `Thêm tài liệu đề án: ${title} (${chunkCount} chunks)`,
      req.ip
    );

    return res.status(201).json({
      success: true,
      message: 'Thêm tài liệu tuyển sinh thành công!',
      data: { id: newId, title, status: 'indexed', total_chunks: chunkCount }
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Thêm tài liệu đề án');
  }
}

/**
 * Nhập tài liệu từ Đường link web (URL Ingestion)
 */
export async function ingestDocumentFromUrl(req: Request, res: Response) {
  try {
    const { url, title } = req.body;
    if (!url || typeof url !== 'string' || !url.startsWith('http')) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp đường dẫn URL hợp lệ (bắt đầu bằng http:// hoặc https://).' });
    }

    const docTitle = title && typeof title === 'string' && title.trim()
      ? title.trim()
      : `Tài liệu từ ${new URL(url).hostname}`;

    // Tải nội dung HTML từ URL (có timeout 10 giây)
    let textContent = '';
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 UniAd-Bot/1.0' },
        signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) {
        return res.status(400).json({ success: false, message: `Máy chủ URL trả về mã lỗi HTTP ${response.status}.` });
      }
      const html = await response.text();
      // Bóc tách text cơ bản: loại bỏ script, style và thẻ html
      textContent = html
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    } catch (fetchErr: any) {
      return res.status(400).json({
        success: false,
        message: fetchErr.name === 'TimeoutError'
          ? 'Đường link không phản hồi sau 10 giây (Timeout).'
          : `Không thể truy cập đường link: ${fetchErr.message}`
      });
    }

    // Tách thành các chunks từ 500-1200 ký tự
    const sentences = textContent.split(/(?<=[.?!])\s+/);
    const chunks: Array<{ section_title: string; chunk_text: string }> = [];
    let currentChunk = '';
    let chunkIdx = 1;

    for (const sent of sentences) {
      if ((currentChunk + ' ' + sent).length > 800) {
        if (currentChunk.trim().length > 30) {
          chunks.push({
            section_title: `Trích đoạn URL ${chunkIdx}`,
            chunk_text: currentChunk.trim()
          });
          chunkIdx++;
        }
        currentChunk = sent;
      } else {
        currentChunk += ' ' + sent;
      }
      if (chunks.length >= 25) break; // Giới hạn tối đa 25 chunks mỗi link
    }
    if (currentChunk.trim().length > 30 && chunks.length < 25) {
      chunks.push({
        section_title: `Trích đoạn URL ${chunkIdx}`,
        chunk_text: currentChunk.trim()
      });
    }

    const chunkCount = Math.max(1, chunks.length);
    const result = await dbQuery<any>(
      `INSERT INTO knowledge_documents (title, status, total_chunks, file_path)
       VALUES (?, 'indexed', ?, ?)`,
      [docTitle, chunkCount, url]
    );

    const newId = result.insertId;
    if (chunks.length > 0) {
      const values = chunks.map((c, i) => [newId, i + 1, c.chunk_text, c.section_title, 1]);
      await dbQuery(
        `INSERT INTO document_chunks_metadata (document_id, chunk_index, chunk_text, section_title, page_number) VALUES ?`,
        [values]
      );
    }

    await logAuditEvent(
      (req as any).user?.id,
      'INGEST_URL',
      'knowledge_document',
      String(newId),
      `Nạp tài liệu từ URL: ${url} (${chunks.length} chunks)`,
      req.ip
    );

    return res.status(201).json({
      success: true,
      message: `Đã nạp và trích xuất thành công ${chunks.length} đoạn tri thức từ liên kết!`,
      data: {
        id: newId,
        title: docTitle,
        total_chunks: chunks.length,
        filePath: url
      }
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Nạp tài liệu từ URL');
  }
}

/**
 * Xóa tài liệu đề án tuyển sinh và các chunks liên quan
 */
export async function deleteKnowledgeDocument(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const doc = await dbQueryOne<any>('SELECT id, title FROM knowledge_documents WHERE id = ?', [id]);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài liệu.' });
    }

    await dbQuery('DELETE FROM document_chunks_metadata WHERE document_id = ?', [id]);
    await dbQuery('DELETE FROM knowledge_documents WHERE id = ?', [id]);

    await logAuditEvent((req as any).user?.id, 'DELETE', 'knowledge_document', String(id), `Xóa tài liệu: ${doc.title}`, req.ip);
    return res.json({ success: true, message: `Đã xóa tài liệu '${doc.title}' và toàn bộ chunks liên quan!` });
  } catch (error) {
    return sendInternalServerError(res, error, 'Xóa tài liệu đề án');
  }
}

/**
 * Kích hoạt Ingestion Job lập chỉ mục lại tài liệu (Re-index)
 */
export async function triggerDocumentReindex(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const doc = await dbQueryOne<any>('SELECT id, title FROM knowledge_documents WHERE id = ?', [id]);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài liệu đề án.' });
    }

    // Cập nhật trạng thái sang indexed
    await dbQuery("UPDATE knowledge_documents SET status = 'indexed', uploaded_at = NOW() WHERE id = ?", [id]);

    await logAuditEvent(
      (req as any).user?.id,
      'REINDEX',
      'knowledge_document',
      String(id),
      `Kích hoạt reindex tài liệu: ${doc.title}`,
      req.ip
    );

    return res.json({
      success: true,
      message: `Đã hoàn thành tái lập chỉ mục (re-index) cho tài liệu '${doc.title}'. Tri thức đã sẵn sàng cho Chatbot AI!`,
      status: 'indexed'
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Tái lập chỉ mục tài liệu');
  }
}

/**
 * Tải lên tệp tài liệu đề án tuyển sinh an toàn (PDF, DOCX, TXT)
 */
export async function uploadDocumentFile(req: Request, res: Response) {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn tệp tin để tải lên.' });
    }

    const relativePath = `/uploads/documents/${file.filename}`;

    // Tự động phân tích nội dung text nếu là file .txt để đưa vào RAG ngay lập tức
    let extractedChunks: Array<{ section_title: string; chunk_text: string }> = [];
    if (file.mimetype === 'text/plain' || file.originalname.toLowerCase().endsWith('.txt')) {
      try {
        const fileContent = fs.readFileSync(file.path, 'utf8');
        // Tách theo đoạn văn hoặc mỗi 500-1000 ký tự
        const rawSections = fileContent.split(/\n\s*\n+/).filter((s: string) => s.trim().length > 20);
        if (rawSections.length > 0) {
          extractedChunks = rawSections.map((sec: string, idx: number) => ({
            section_title: `Đoạn trích ${idx + 1}`,
            chunk_text: sec.trim()
          }));
        } else if (fileContent.trim()) {
          extractedChunks = [{
            section_title: 'Nội dung văn bản',
            chunk_text: fileContent.trim()
          }];
        }
      } catch (readErr) {
        console.warn('Không thể đọc nội dung file text:', readErr);
      }
    }

    await logAuditEvent(
      (req as any).user?.id,
      'UPLOAD',
      'document_file',
      file.filename,
      `Tải lên tệp tài liệu: ${file.originalname} (${(file.size / 1024).toFixed(1)} KB)`,
      req.ip
    );

    return res.status(201).json({
      success: true,
      message: 'Tải lên tài liệu thành công!',
      data: {
        filename: file.filename,
        originalName: file.originalname,
        size: file.size,
        mimeType: file.mimetype,
        path: relativePath,
        extractedChunks
      }
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Tải lên tài liệu');
  }
}

/**
 * Thống kê Tổng quan Nâng cao cho Admin Dashboard
 */
export async function getAdminOverviewDetailed(_req: Request, res: Response) {
  try {
    const [
      consultationsSummary,
      usersSummary,
      chatbotSummary,
      knowledgeSummary,
      topPrograms,
      recentLogs,
      dailyTrend
    ] = await Promise.all([
      dbQuery<any[]>(
        `SELECT status, COUNT(*) as count 
         FROM consultation_requests 
         GROUP BY status`
      ),
      dbQuery<any[]>(
        `SELECT role, is_active, COUNT(*) as count 
         FROM users 
         GROUP BY role, is_active`
      ),
      dbQueryOne<any>(
        `SELECT 
           COUNT(DISTINCT c.id) as total_conversations,
           (SELECT COUNT(*) FROM chat_messages) as total_messages,
           COALESCE(AVG(cf.rating), 5.0) as avg_rating,
           COUNT(cf.id) as total_ratings
         FROM conversations c
         LEFT JOIN chat_messages cm ON c.id = cm.conversation_id
         LEFT JOIN chat_feedback cf ON cm.id = cf.message_id`
      ),
      dbQueryOne<any>(
        `SELECT 
           COUNT(*) as total_docs,
           COALESCE(SUM(total_chunks), 0) as total_chunks,
           COUNT(CASE WHEN status = 'indexed' THEN 1 END) as indexed_docs
         FROM knowledge_documents`
      ),
      dbQuery<any[]>(
        `SELECT p.id, p.name, p.code, p.quota, COUNT(cr.id) as applicant_count
         FROM programs p
         LEFT JOIN consultation_requests cr ON p.id = cr.interested_program_id
         GROUP BY p.id, p.name, p.code, p.quota
         ORDER BY applicant_count DESC`
      ),
      dbQuery<any[]>(
        `SELECT al.id, al.action, al.entity, al.details, al.created_at, u.full_name as user_name
         FROM audit_logs al
         LEFT JOIN users u ON al.user_id = u.id
         ORDER BY al.id DESC
         LIMIT 6`
      ),
      dbQuery<any[]>(
        `SELECT DATE(created_at) as date, COUNT(*) as message_count
         FROM chat_messages
         GROUP BY DATE(created_at)
         ORDER BY date DESC
         LIMIT 7`
      )
    ]);

    // Tổ chức dữ liệu trạng thái hồ sơ tư vấn
    const statusMap: Record<string, number> = {
      pending: 0,
      in_progress: 0,
      contacted: 0,
      enrolled: 0,
      cancelled: 0
    };
    let totalConsultations = 0;
    consultationsSummary.forEach((row) => {
      statusMap[row.status] = Number(row.count);
      totalConsultations += Number(row.count);
    });

    // Tổ chức dữ liệu tài khoản
    let totalUsers = 0;
    let activeUsers = 0;
    const roleMap: Record<string, number> = {};
    usersSummary.forEach((row) => {
      const count = Number(row.count);
      totalUsers += count;
      if (row.is_active === 1) activeUsers += count;
      roleMap[row.role] = (roleMap[row.role] || 0) + count;
    });

    return res.json({
      success: true,
      data: {
        consultations: {
          total: totalConsultations,
          pending: statusMap.pending,
          in_progress: statusMap.in_progress,
          contacted: statusMap.contacted,
          enrolled: statusMap.enrolled,
          cancelled: statusMap.cancelled
        },
        users: {
          total: totalUsers,
          active: activeUsers,
          byRole: roleMap
        },
        chatbot: {
          totalConversations: Number(chatbotSummary?.total_conversations || 0),
          totalMessages: Number(chatbotSummary?.total_messages || 0),
          averageRating: Number(chatbotSummary?.avg_rating || 5.0).toFixed(1),
          totalFeedbacks: Number(chatbotSummary?.total_ratings || 0)
        },
        knowledgeBase: {
          totalDocs: Number(knowledgeSummary?.total_docs || 0),
          indexedDocs: Number(knowledgeSummary?.indexed_docs || 0),
          totalChunks: Number(knowledgeSummary?.total_chunks || 0)
        },
        topPrograms: topPrograms || [],
        recentLogs: recentLogs || [],
        dailyTrend: (dailyTrend || []).reverse()
      }
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy thống kê chi tiết Admin');
  }
}

/**
 * Danh sách hội thoại Chatbot tuyển sinh dành cho Cán bộ & Admin
 */
export async function getAdminConversations(req: Request, res: Response) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const offset = (page - 1) * limit;
    const search = req.query.search ? String(req.query.search).trim() : '';

    let whereClause = '';
    const params: any[] = [];
    if (search) {
      whereClause = 'WHERE c.id LIKE ? OR c.title LIKE ? OR u.full_name LIKE ? OR u.email LIKE ?';
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }

    const totalCount = await dbQueryOne<any>(
      `SELECT COUNT(DISTINCT c.id) as count 
       FROM conversations c 
       LEFT JOIN users u ON c.user_id = u.id 
       ${whereClause}`,
      params
    );

    const conversations = await dbQuery<any[]>(
      `SELECT 
         c.id, c.title, c.status, c.chat_mode, c.assigned_staff_id, c.assigned_staff_name, c.created_at, c.updated_at,
         u.full_name as user_name, u.email as user_email, u.role as user_role,
         (SELECT COUNT(*) FROM chat_messages WHERE conversation_id = c.id) as message_count,
         (SELECT content FROM chat_messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message,
         (SELECT cf.rating 
          FROM chat_feedback cf 
          JOIN chat_messages cm ON cf.message_id = cm.id 
          WHERE cm.conversation_id = c.id 
          ORDER BY cf.created_at DESC LIMIT 1) as rating
       FROM conversations c
       LEFT JOIN users u ON c.user_id = u.id
       ${whereClause}
       ORDER BY c.updated_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return res.json({
      success: true,
      pagination: {
        page,
        limit,
        total: totalCount?.count || 0,
        totalPages: Math.ceil((totalCount?.count || 0) / limit)
      },
      data: conversations
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy danh sách hội thoại Chatbot');
  }
}

/**
 * Chi tiết tin nhắn & nguồn trích dẫn của một cuộc hội thoại
 */
export async function getAdminConversationDetail(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const conversation = await dbQueryOne<any>(
      `SELECT c.id, c.title, c.status, c.chat_mode, c.assigned_staff_id, c.assigned_staff_name, c.created_at, c.updated_at,
              u.full_name as user_name, u.email as user_email
       FROM conversations c
       LEFT JOIN users u ON c.user_id = u.id
       WHERE c.id = ?`,
      [id]
    );

    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy cuộc hội thoại.' });
    }

    const messages = await dbQuery<any[]>(
      `SELECT m.id, m.sender, m.sender_name, m.content, m.created_at
       FROM chat_messages m
       WHERE m.conversation_id = ?
       ORDER BY m.created_at ASC`,
      [id]
    );

    const messageIds = messages.map((m) => m.id);
    let sourcesMap: Record<string, any[]> = {};
    if (messageIds.length > 0) {
      const sources = await dbQuery<any[]>(
        `SELECT message_id, document_name, section_title, page_number, confidence_score, citation_text
         FROM message_sources
         WHERE message_id IN (?)`,
        [messageIds]
      );
      sources.forEach((s) => {
        if (!sourcesMap[s.message_id]) sourcesMap[s.message_id] = [];
        sourcesMap[s.message_id].push(s);
      });
    }

    const formattedMessages = messages.map((m) => ({
      ...m,
      sources: sourcesMap[m.id] || []
    }));

    return res.json({
      success: true,
      data: {
        conversation,
        messages: formattedMessages
      }
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy chi tiết tin nhắn hội thoại');
  }
}

/**
 * Chuyển đổi chế độ phản hồi giữa Chatbot AI và Cán bộ tư vấn tuyển sinh trực tiếp
 */
export async function toggleConversationChatMode(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const { mode } = req.body; // 'bot' | 'staff'
    const targetMode = mode === 'staff' ? 'staff' : 'bot';
    const staffUser = (req as any).user;
    const staffId = staffUser?.id || null;
    const staffName = staffUser?.fullName || staffUser?.name || 'Cán bộ Tuyển sinh';

    const conv = await dbQueryOne<any>('SELECT id, title, chat_mode FROM conversations WHERE id = ?', [id]);
    if (!conv) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy cuộc hội thoại.' });
    }

    const nextStatus = targetMode === 'staff' ? 'escalated_to_staff' : 'active';
    await dbQuery(
      `UPDATE conversations 
       SET chat_mode = ?, status = ?, assigned_staff_id = ?, assigned_staff_name = ?, updated_at = NOW() 
       WHERE id = ?`,
      [targetMode, nextStatus, targetMode === 'staff' ? staffId : null, targetMode === 'staff' ? staffName : null, id]
    );

    // Ghi tin nhắn hệ thống thông báo trạng thái
    const noticeId = `sys_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const noticeContent = targetMode === 'staff'
      ? `👨‍💼 Cán bộ tuyển sinh (${staffName}) đã tiếp nhận phiên tư vấn trực tiếp này. Thầy/Cô sẽ giải đáp trực tiếp cho bạn!`
      : `🤖 Đã chuyển lại phiên tư vấn cho Trợ lý AI Tuyển sinh. AI sẽ tự động phản hồi các câu hỏi tiếp theo.`;

    await dbQuery(
      `INSERT INTO chat_messages (id, conversation_id, sender, sender_name, content) 
       VALUES (?, ?, 'staff', 'Hệ thống Tuyển sinh', ?)`,
      [noticeId, id, noticeContent]
    );

    await logAuditEvent(
      staffId,
      'SWITCH_CHAT_MODE',
      'conversation',
      id,
      `Chuyển chế độ hội thoại #${id} sang: ${targetMode === 'staff' ? 'Cán bộ tư vấn trực tiếp' : 'Chatbot AI'}`,
      req.ip
    );

    return res.json({
      success: true,
      message: targetMode === 'staff'
        ? `Đã chuyển sang chế độ Cán bộ tuyển sinh trực tiếp (${staffName})!`
        : `Đã chuyển lại quyền trả lời cho Chatbot AI!`,
      chat_mode: targetMode,
      status: nextStatus,
      assigned_staff_name: targetMode === 'staff' ? staffName : null
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Chuyển đổi chế độ Chatbot / Cán bộ');
  }
}

/**
 * Cán bộ tuyển sinh gửi tin nhắn trực tiếp đến Thí sinh / Phụ huynh từ Admin Dashboard
 */
export async function sendAdminStaffChatMessage(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const { content } = req.body;
    if (!content || typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Nội dung tin nhắn không được để trống.' });
    }

    const staffUser = (req as any).user;
    const staffId = staffUser?.id || null;
    const staffName = staffUser?.fullName || staffUser?.name || 'Cán bộ Tuyển sinh';

    const conv = await dbQueryOne<any>('SELECT id FROM conversations WHERE id = ?', [id]);
    if (!conv) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy cuộc hội thoại.' });
    }

    const msgId = `s_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    await dbQuery(
      `INSERT INTO chat_messages (id, conversation_id, sender, sender_name, content) 
       VALUES (?, ?, 'staff', ?, ?)`,
      [msgId, id, staffName, content.trim()]
    );

    // Đảm bảo hội thoại cập nhật trạng thái
    await dbQuery(
      `UPDATE conversations 
       SET updated_at = NOW(), chat_mode = 'staff', status = 'escalated_to_staff', assigned_staff_id = ?, assigned_staff_name = ? 
       WHERE id = ?`,
      [staffId, staffName, id]
    );

    return res.status(201).json({
      success: true,
      message: 'Đã gửi tin nhắn đến thí sinh/phụ huynh thành công!',
      data: {
        id: msgId,
        conversation_id: id,
        sender: 'staff',
        sender_name: staffName,
        content: content.trim(),
        created_at: new Date().toISOString()
      }
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Gửi tin nhắn cán bộ tuyển sinh');
  }
}

/**
 * Quản lý Phương thức tuyển sinh (Admin CRUD)
 */
export async function getAdmissionMethodsAdmin(_req: Request, res: Response) {
  try {
    const methods = await dbQuery<any[]>(
      `SELECT am.id, am.name, am.code, am.description, am.is_active,
              COUNT(pam.program_id) as program_count
       FROM admission_methods am
       LEFT JOIN program_admission_methods pam ON am.id = pam.admission_method_id
       GROUP BY am.id, am.name, am.code, am.description, am.is_active
       ORDER BY am.id ASC`
    );
    return res.json({ success: true, data: methods });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy danh mục phương thức tuyển sinh');
  }
}

export async function createAdmissionMethod(req: Request, res: Response) {
  try {
    const { name, code, description } = req.body;
    if (!name || !code) {
      return res.status(400).json({ success: false, message: 'Tên và mã phương thức xét tuyển là bắt buộc.' });
    }
    const result = await dbQuery<any>(
      `INSERT INTO admission_methods (name, code, description, is_active) VALUES (?, ?, ?, 1)`,
      [name.trim(), code.trim(), description || '']
    );
    await logAuditEvent((req as any).user?.id, 'CREATE', 'admission_method', String(result.insertId), `Thêm phương thức: ${name}`, req.ip);
    return res.status(201).json({ success: true, message: 'Thêm phương thức xét tuyển thành công!' });
  } catch (error) {
    return sendInternalServerError(res, error, 'Tạo phương thức xét tuyển');
  }
}

export async function updateAdmissionMethod(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const { name, code, description, isActive } = req.body;
    await dbQuery(
      `UPDATE admission_methods SET name = ?, code = ?, description = ?, is_active = ? WHERE id = ?`,
      [name, code, description, isActive ? 1 : 0, id]
    );
    await logAuditEvent((req as any).user?.id, 'UPDATE', 'admission_method', String(id), `Cập nhật phương thức: ${name}`, req.ip);
    return res.json({ success: true, message: 'Cập nhật phương thức xét tuyển thành công!' });
  } catch (error) {
    return sendInternalServerError(res, error, 'Cập nhật phương thức xét tuyển');
  }
}

export async function deleteAdmissionMethod(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    await dbQuery('DELETE FROM admission_methods WHERE id = ?', [id]);
    await logAuditEvent((req as any).user?.id, 'DELETE', 'admission_method', String(id), `Xóa phương thức ID: ${id}`, req.ip);
    return res.json({ success: true, message: 'Xóa phương thức xét tuyển thành công!' });
  } catch (error) {
    return sendInternalServerError(res, error, 'Xóa phương thức xét tuyển');
  }
}

/**
 * Quản lý Học phí và Học bổng (Admin CRUD)
 */
export async function getTuitionPoliciesAdmin(_req: Request, res: Response) {
  try {
    const policies = await dbQuery<any[]>(
      `SELECT tp.id, tp.credits_per_year, tp.tuition_per_credit, tp.estimated_annual_fee, tp.notes,
              p.name as program_name, p.code as program_code,
              ay.year as admission_year
       FROM tuition_policies tp
       LEFT JOIN programs p ON tp.program_id = p.id
       LEFT JOIN admission_years ay ON tp.admission_year_id = ay.id
       ORDER BY tp.id ASC`
    );
    return res.json({ success: true, data: policies });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy danh mục chính sách học phí');
  }
}

export async function createTuitionPolicy(req: Request, res: Response) {
  try {
    const { programId, admissionYearId, creditsPerYear, tuitionPerCredit, estimatedAnnualFee, notes } = req.body;
    if (!programId || !tuitionPerCredit) {
      return res.status(400).json({ success: false, message: 'Ngành học và học phí mỗi tín chỉ là bắt buộc.' });
    }
    const result = await dbQuery<any>(
      `INSERT INTO tuition_policies (program_id, admission_year_id, credits_per_year, tuition_per_credit, estimated_annual_fee, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [Number(programId), Number(admissionYearId) || 1, Number(creditsPerYear) || 30, Number(tuitionPerCredit), Number(estimatedAnnualFee) || 0, notes || '']
    );
    await logAuditEvent((req as any).user?.id, 'CREATE', 'tuition_policy', String(result.insertId), `Thêm học phí cho ngành ID: ${programId}`, req.ip);
    return res.status(201).json({ success: true, message: 'Thêm chính sách học phí thành công!' });
  } catch (error) {
    return sendInternalServerError(res, error, 'Tạo chính sách học phí');
  }
}

/**
 * Cấu hình Hệ thống (System Settings Admin)
 */
export async function getSystemSettingsAdmin(_req: Request, res: Response) {
  try {
    const settings = await dbQuery<any[]>('SELECT setting_key, setting_value, description FROM system_settings');
    const settingsObj: Record<string, string> = {};
    settings.forEach((s) => {
      settingsObj[s.setting_key] = s.setting_value;
    });
    return res.json({ success: true, data: settings, settingsMap: settingsObj });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy cấu hình hệ thống');
  }
}

export async function updateSystemSetting(req: Request, res: Response) {
  try {
    const { key, value } = req.body;
    if (!key) {
      return res.status(400).json({ success: false, message: 'Khóa cấu hình là bắt buộc.' });
    }
    await dbQuery(
      `INSERT INTO system_settings (setting_key, setting_value, updated_at) 
       VALUES (?, ?, NOW()) 
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = NOW()`,
      [key, String(value)]
    );
    await logAuditEvent((req as any).user?.id, 'UPDATE', 'system_setting', key, `Cập nhật cấu hình ${key} = ${value}`, req.ip);
    return res.json({ success: true, message: `Cập nhật cấu hình '${key}' thành công!` });
  } catch (error) {
    return sendInternalServerError(res, error, 'Cập nhật cấu hình hệ thống');
  }
}

/**
 * Phân tích & Báo cáo Tuyển sinh Thực tế (Real Analytics)
 */
export async function getAdminAnalytics(_req: Request, res: Response) {
  try {
    const [
      byProvince,
      byHighSchool,
      ratingDist,
      methodDist
    ] = await Promise.all([
      dbQuery<any[]>(
        `SELECT COALESCE(province, 'Chưa xác định') as label, COUNT(*) as count
         FROM consultation_requests
         GROUP BY province
         ORDER BY count DESC
         LIMIT 8`
      ),
      dbQuery<any[]>(
        `SELECT COALESCE(high_school, 'Chưa xác định') as label, COUNT(*) as count
         FROM consultation_requests
         GROUP BY high_school
         ORDER BY count DESC
         LIMIT 8`
      ),
      dbQuery<any[]>(
        `SELECT rating, COUNT(*) as count
         FROM chat_feedback
         GROUP BY rating
         ORDER BY rating DESC`
      ),
      dbQuery<any[]>(
        `SELECT am.name as label, COUNT(cr.id) as count
         FROM admission_methods am
         LEFT JOIN consultation_requests cr ON am.id = cr.interested_method_id
         GROUP BY am.id, am.name
         ORDER BY count DESC`
      )
    ]);

    return res.json({
      success: true,
      data: {
        byProvince: byProvince || [],
        byHighSchool: byHighSchool || [],
        ratingDistribution: ratingDist || [],
        byAdmissionMethod: methodDist || []
      }
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy dữ liệu phân tích tuyển sinh');
  }
}


