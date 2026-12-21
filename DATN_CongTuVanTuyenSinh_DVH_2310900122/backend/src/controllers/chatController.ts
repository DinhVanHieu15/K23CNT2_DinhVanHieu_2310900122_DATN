import { Request, Response } from 'express';
import crypto from 'node:crypto';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/mysql';
import { generateAdmissionsAIResponse } from '../services/ragAdmissionsService';

export async function handleAdmissionsChat(req: Request, res: Response) {
  try {
    const content = typeof req.body?.message === 'string'
      ? req.body.message.trim()
      : typeof req.body?.content === 'string'
      ? req.body.content.trim()
      : '';
    let conversationId = typeof req.body?.conversationId === 'string' ? req.body.conversationId.trim() : '';
    const channel = req.body?.channel === 'widget' ? 'widget' : 'website';
    const userId = (req as any).user?.id || null;

    if (!content) {
      return res.status(400).json({ success: false, message: 'Nội dung câu hỏi không được để trống.' });
    }

    if (content.length > 3000) {
      return res.status(400).json({ success: false, message: 'Nội dung câu hỏi vượt quá giới hạn 3000 ký tự.' });
    }

    // 1. Kiểm tra hoặc tạo hội thoại mới
    if (!conversationId) {
      conversationId = `conv_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
      const title = content.length > 50 ? content.slice(0, 47) + '...' : content;
      await pool.query(
        `INSERT INTO conversations (id, user_id, channel, title, status) VALUES (?, ?, ?, ?, 'active')`,
        [conversationId, userId, channel, title]
      );
    } else {
      // Kiểm tra hội thoại có tồn tại không
      const [convRows] = await pool.query<RowDataPacket[]>(
        `SELECT id FROM conversations WHERE id = ?`,
        [conversationId]
      );
      if (convRows.length === 0) {
        const title = content.length > 50 ? content.slice(0, 47) + '...' : content;
        await pool.query(
          `INSERT INTO conversations (id, user_id, channel, title, status) VALUES (?, ?, ?, ?, 'active')`,
          [conversationId, userId, channel, title]
        );
      } else {
        await pool.query(
          `UPDATE conversations SET updated_at = NOW() WHERE id = ?`,
          [conversationId]
        );
      }
    }

    // 2. Lưu tin nhắn của Thí sinh
    const userMsgId = `u_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    await pool.query(
      `INSERT INTO chat_messages (id, conversation_id, sender, sender_name, content) VALUES (?, ?, 'candidate', ?, ?)`,
      [userMsgId, conversationId, (req as any).user?.fullName || 'Thí sinh', content]
    );

    // 2.5 Kiểm tra xem cuộc hội thoại đang ở chế độ Chatbot AI hay Cán bộ tuyển sinh
    const [convCheck] = await pool.query<RowDataPacket[]>(
      `SELECT chat_mode, assigned_staff_name FROM conversations WHERE id = ?`,
      [conversationId]
    );
    const chatMode = convCheck[0]?.chat_mode || 'bot';
    const assignedStaffName = convCheck[0]?.assigned_staff_name || 'Cán bộ Tuyển sinh';

    if (chatMode === 'staff') {
      // Đang ở chế độ Cán bộ tuyển sinh trực tiếp: Không gọi AI RAG, thông báo cán bộ đang trực
      return res.json({
        success: true,
        mode: 'staff',
        message: 'Tin nhắn đã được chuyển đến Cán bộ tư vấn trực tiếp.',
        data: {
          conversationId,
          userMessage: {
            id: userMsgId,
            sender: 'candidate',
            content,
            createdAt: new Date().toISOString()
          },
          staffStatus: {
            mode: 'staff',
            assignedStaffName,
            statusText: `Cán bộ ${assignedStaffName} đang trực tiếp tiếp nhận và sẽ phản hồi trong giây lát.`
          }
        },
        reply: `Tin nhắn của bạn đã được gửi. Cán bộ tuyển sinh (${assignedStaffName}) đang trực tuyến hỗ trợ bạn.`
      });
    }

    // 3. Lấy lịch sử các tin nhắn gần nhất để làm ngữ cảnh
    const [historyRows] = await pool.query<RowDataPacket[]>(
      `SELECT sender, content FROM chat_messages 
       WHERE conversation_id = ? 
       ORDER BY created_at ASC 
       LIMIT 10`,
      [conversationId]
    );

    const history = historyRows.map((r) => ({
      sender: r.sender,
      content: r.content
    }));

    // 4. Sinh phản hồi AI thông minh với RAG từ tri thức tuyển sinh Đại học DATNDVH
    const botReply = await generateAdmissionsAIResponse(content, history);
    const botMsgId = botReply.id || `b_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

    // 4.5 Nếu câu hỏi không có trong tài liệu hoặc cần chuyển Cán bộ tư vấn viên
    if (botReply.needsHumanCounselor) {
      await pool.query(
        `UPDATE conversations 
         SET status = 'escalated_to_staff', 
             chat_mode = 'staff', 
             assigned_staff_name = COALESCE(assigned_staff_name, 'Cán bộ Ban Tuyển sinh DATNDVH') 
         WHERE id = ?`,
        [conversationId]
      );

      // Thêm bản ghi vào consultation_requests nếu chưa có
      try {
        const candidateName = (req as any).user?.fullName || (req as any).user?.name || 'Thí sinh trực tuyến';
        const candidatePhone = (req as any).user?.phone || '0359417365';
        const candidateEmail = (req as any).user?.email || null;
        await pool.query(
          `INSERT INTO consultation_requests (candidate_user_id, candidate_name, candidate_phone, candidate_email, status, notes)
           VALUES (?, ?, ?, ?, 'pending', ?)`,
          [
            userId,
            candidateName,
            candidatePhone,
            candidateEmail,
            `Chuyển tiếp tự động từ Chatbot: ${botReply.counselorReason || 'Câu hỏi cần tư vấn viên chuyên sâu'} - Câu hỏi: "${content.slice(0, 150)}"`
          ]
        );
      } catch (reqErr) {
        console.warn('Lỗi ghi consultation_requests từ chat escalation:', reqErr);
      }
    }

    // 5. Lưu tin nhắn phản hồi của Bot
    await pool.query(
      `INSERT INTO chat_messages (id, conversation_id, sender, sender_name, content) VALUES (?, ?, 'bot', 'Trợ lý AI Tuyển sinh DATNDVH', ?)`,
      [botMsgId, conversationId, botReply.content]
    );

    // 6. Lưu trích dẫn nguồn tài liệu (message_sources) phục vụ minh bạch thông tin
    if (botReply.sources && botReply.sources.length > 0) {
      for (const s of botReply.sources) {
        await pool.query(
          `INSERT INTO message_sources (message_id, document_name, section_title, page_number, source_url, citation_text, confidence_score)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            botMsgId,
            s.documentName,
            s.sectionTitle || 'Thông tin chung',
            s.pageNumber || 1,
            s.sourceUrl || null,
            s.citationText,
            s.confidenceScore || 1.0
          ]
        );
      }
    }

    return res.json({
      success: true,
      mode: botReply.needsHumanCounselor ? 'escalated_to_staff' : 'bot',
      needsHumanCounselor: !!botReply.needsHumanCounselor,
      data: {
        conversationId,
        userMessage: {
          id: userMsgId,
          sender: 'candidate',
          content,
          createdAt: new Date().toISOString()
        },
        botReply: {
          id: botMsgId,
          sender: 'bot',
          content: botReply.content,
          sources: botReply.sources,
          quickReplies: botReply.quickReplies,
          needsHumanCounselor: !!botReply.needsHumanCounselor,
          createdAt: new Date().toISOString()
        }
      },
      reply: botReply.content,
      sources: botReply.sources,
      quickReplies: botReply.quickReplies
    });

  } catch (error) {
    console.error('Lỗi khi xử lý chatbot tuyển sinh:', error);
    return res.status(500).json({
      success: false,
      message: 'Có lỗi xảy ra khi xử lý câu hỏi tư vấn tuyển sinh.'
    });
  }
}

export async function getConversationMessages(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ success: false, message: 'Thiếu mã hội thoại.' });
    }

    // Kiểm tra quyền sở hữu cuộc hội thoại (Chống IDOR - Section 10)
    const [convRows] = await pool.query<RowDataPacket[]>(
      `SELECT id, user_id FROM conversations WHERE id = ?`,
      [id]
    );

    if (convRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy cuộc hội thoại.' });
    }

    const conv = convRows[0];
    const currentUser = (req as any).user;
    if (conv.user_id !== null && conv.user_id !== undefined) {
      const isOwner = currentUser && (Number(currentUser.id) === Number(conv.user_id) || Number(currentUser.sub) === Number(conv.user_id));
      const isStaff = currentUser && ['admin', 'staff_admissions', 'agent', 'supervisor'].includes(currentUser.role);
      if (!isOwner && !isStaff) {
        return res.status(403).json({
          success: false,
          message: 'Bạn không có quyền truy cập vào cuộc hội thoại của tài khoản khác (IDOR Protection).'
        });
      }
    }

    const [msgRows] = await pool.query<RowDataPacket[]>(
      `SELECT m.id, m.conversation_id, m.sender, m.sender_name, m.content, m.created_at
       FROM chat_messages m
       WHERE m.conversation_id = ?
       ORDER BY m.created_at ASC`,
      [id]
    );

    const messageIds = msgRows.map((m) => m.id);
    let sourcesMap: Record<string, any[]> = {};
    let feedbackMap: Record<string, number> = {};

    if (messageIds.length > 0) {
      const [sourceRows] = await pool.query<RowDataPacket[]>(
        `SELECT message_id, document_name, section_title, page_number, source_url, citation_text, confidence_score
         FROM message_sources
         WHERE message_id IN (?)`,
        [messageIds]
      );
      sourceRows.forEach((s) => {
        if (!sourcesMap[s.message_id]) sourcesMap[s.message_id] = [];
        sourcesMap[s.message_id].push({
          documentName: s.document_name,
          sectionTitle: s.section_title,
          pageNumber: s.page_number,
          sourceUrl: s.source_url,
          citationText: s.citation_text,
          confidenceScore: s.confidence_score
        });
      });

      const [fbRows] = await pool.query<RowDataPacket[]>(
        `SELECT message_id, rating FROM chat_feedback WHERE message_id IN (?)`,
        [messageIds]
      );
      fbRows.forEach((fb) => {
        feedbackMap[fb.message_id] = fb.rating;
      });
    }

    const formattedMessages = msgRows.map((m) => ({
      id: m.id,
      sender: m.sender === 'candidate' ? 'user' : m.sender,
      senderName: m.sender_name,
      content: m.content,
      createdAt: m.created_at,
      sources: sourcesMap[m.id] || [],
      userRating: feedbackMap[m.id] || null
    }));

    return res.json({
      success: true,
      data: formattedMessages
    });

  } catch (error) {
    console.error('Lỗi khi lấy tin nhắn hội thoại:', error);
    return res.status(500).json({ success: false, message: 'Không thể tải tin nhắn hội thoại.' });
  }
}

export async function getCandidateConversations(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id || null;
    const requestedIds = typeof req.query.ids === 'string'
      ? req.query.ids.split(',').map(s => s.trim()).filter(Boolean)
      : [];

    let convs: RowDataPacket[] = [];

    if (userId) {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT c.id, c.title, c.status, c.created_at, c.updated_at,
                (SELECT content FROM chat_messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message
         FROM conversations c
         WHERE c.user_id = ?
         ORDER BY c.updated_at DESC
         LIMIT 20`,
        [userId]
      );
      convs = rows;
    } else if (requestedIds.length > 0) {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT c.id, c.title, c.status, c.created_at, c.updated_at,
                (SELECT content FROM chat_messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message
         FROM conversations c
         WHERE c.id IN (?)
         ORDER BY c.updated_at DESC
         LIMIT 20`,
        [requestedIds]
      );
      convs = rows;
    } else {
      // Nếu là khách vãng lai chưa đăng nhập, lấy các cuộc hội thoại công khai gần nhất
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT c.id, c.title, c.status, c.created_at, c.updated_at,
                (SELECT content FROM chat_messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message
         FROM conversations c
         WHERE c.user_id IS NULL AND c.channel = 'website'
         ORDER BY c.updated_at DESC
         LIMIT 10`
      );
      convs = rows;
    }

    return res.json({
      success: true,
      data: convs
    });

  } catch (error) {
    console.error('Lỗi khi lấy danh sách hội thoại:', error);
    return res.status(500).json({ success: false, message: 'Không thể tải danh sách hội thoại.' });
  }
}

export async function submitMessageFeedback(req: Request, res: Response) {
  try {
    const { messageId, rating, reason } = req.body;
    if (!messageId || typeof rating !== 'number') {
      return res.status(400).json({ success: false, message: 'Thiếu mã tin nhắn hoặc điểm đánh giá.' });
    }

    await pool.query(
      `INSERT INTO chat_feedback (message_id, rating, reason) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating), reason = VALUES(reason)`,
      [messageId, rating, reason || null]
    );

    return res.json({
      success: true,
      message: 'Cảm ơn bạn đã gửi đánh giá câu trả lời!'
    });

  } catch (error) {
    console.error('Lỗi khi lưu đánh giá tin nhắn:', error);
    return res.status(500).json({ success: false, message: 'Không thể lưu đánh giá.' });
  }
}

export async function deleteConversation(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ success: false, message: 'Thiếu mã hội thoại.' });
    }

    const [convRows] = await pool.query<RowDataPacket[]>('SELECT id, user_id FROM conversations WHERE id = ?', [id]);
    if (convRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy cuộc hội thoại.' });
    }

    const conv = convRows[0];
    const currentUser = (req as any).user;
    const isOwner = currentUser && (Number(currentUser.id) === Number(conv.user_id) || Number(currentUser.sub) === Number(conv.user_id));
    const isStaff = currentUser && ['admin', 'staff_admissions', 'agent', 'supervisor'].includes(currentUser.role);

    if (conv.user_id && !isOwner && !isStaff) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền xóa cuộc hội thoại của tài khoản khác (IDOR Protection).' });
    }

    await pool.query('DELETE FROM chat_feedback WHERE message_id IN (SELECT id FROM chat_messages WHERE conversation_id = ?)', [id]);
    await pool.query('DELETE FROM message_sources WHERE message_id IN (SELECT id FROM chat_messages WHERE conversation_id = ?)', [id]);
    await pool.query('DELETE FROM chat_messages WHERE conversation_id = ?', [id]);
    await pool.query(`DELETE FROM conversations WHERE id = ?`, [id]);
    return res.json({ success: true, message: 'Đã xóa hội thoại thành công.' });

  } catch (error) {
    console.error('Lỗi khi xóa hội thoại:', error);
    return res.status(500).json({ success: false, message: 'Không thể xóa hội thoại.' });
  }
}
