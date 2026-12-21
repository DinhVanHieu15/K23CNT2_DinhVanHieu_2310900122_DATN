import { Request, Response } from 'express';
import { dbQuery, dbQueryOne } from '../config/mysql';
import { sendInternalServerError } from '../httpErrors';
import { sendConsultationConfirmationEmail } from '../config/mail';

/**
 * Đăng ký xét tuyển & tư vấn tuyển sinh trực tuyến (Dành cho Thí sinh & Phụ huynh)
 */
export async function createConsultationRequest(req: Request, res: Response) {
  try {
    const {
      candidateName,
      candidatePhone,
      candidateEmail,
      highSchool,
      province,
      interestedProgramId,
      interestedMethodId,
      notes
    } = req.body;

    if (!candidateName || typeof candidateName !== 'string' || !candidateName.trim()) {
      return res.status(400).json({ success: false, message: 'Họ và tên thí sinh không được để trống.' });
    }

    if (!candidatePhone || typeof candidatePhone !== 'string' || !candidatePhone.trim()) {
      return res.status(400).json({ success: false, message: 'Số điện thoại liên hệ là bắt buộc.' });
    }

    // Lấy ID người dùng nếu thí sinh đã đăng nhập (hoặc tìm theo email/phone)
    let userId = (req as any).user?.sub ? Number((req as any).user.sub) : null;
    if (!userId && candidateEmail) {
      const existingUser = await dbQueryOne<any>('SELECT id FROM users WHERE email = ?', [candidateEmail.trim().toLowerCase()]);
      if (existingUser) {
        userId = existingUser.id;
      }
    }

    const result = await dbQuery<any>(
      `INSERT INTO consultation_requests 
        (candidate_user_id, candidate_name, candidate_phone, candidate_email, 
         high_school, province, interested_program_id, interested_method_id, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        userId,
        candidateName.trim(),
        candidatePhone.trim(),
        candidateEmail ? candidateEmail.trim() : null,
        highSchool ? highSchool.trim() : null,
        province ? province.trim() : null,
        interestedProgramId ? Number(interestedProgramId) : null,
        interestedMethodId ? Number(interestedMethodId) : null,
        notes ? notes.trim() : null
      ]
    );

    const insertedId = result.insertId;

    // Gửi email xác nhận đăng ký tư vấn tuyển sinh tự động nếu thí sinh cung cấp email
    if (candidateEmail && candidateEmail.trim()) {
      (async () => {
        try {
          let programName = '';
          let methodName = '';
          if (interestedProgramId) {
            const prog = await dbQueryOne<any>('SELECT name FROM programs WHERE id = ?', [Number(interestedProgramId)]);
            if (prog) programName = prog.name;
          }
          if (interestedMethodId) {
            const meth = await dbQueryOne<any>('SELECT name FROM admission_methods WHERE id = ?', [Number(interestedMethodId)]);
            if (meth) methodName = meth.name;
          }

          await sendConsultationConfirmationEmail(candidateEmail, {
            requestId: insertedId,
            candidateName: candidateName.trim(),
            phone: candidatePhone.trim(),
            programName,
            methodName
          });
        } catch (mailErr: any) {
          console.warn('[Mail Service] Không thể gửi email xác nhận tư vấn:', mailErr.message);
        }
      })();
    }

    return res.status(201).json({
      success: true,
      message: 'Đăng ký tư vấn tuyển sinh thành công! Ban Tuyển sinh Đại học DATNDVH sẽ liên hệ với bạn trong vòng 24 giờ.',
      data: {
        requestId: insertedId,
        candidateName,
        candidatePhone,
        status: 'pending'
      }
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Đăng ký tư vấn tuyển sinh');
  }
}

/**
 * Thí sinh xem danh sách các hồ sơ tư vấn của chính mình
 */
export async function getMyConsultations(req: Request, res: Response) {
  try {
    const userId = Number((req as any).user?.sub);
    const userEmail = (req as any).user?.email;
    const userPhone = (req as any).user?.phone;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập để xem hồ sơ.' });
    }

    const requests = await dbQuery(
      `SELECT cr.id, cr.candidate_name, cr.candidate_phone, cr.candidate_email,
              cr.high_school, cr.province, cr.status, cr.notes, cr.created_at,
              p.name as program_name, p.code as program_code,
              am.name as method_name
       FROM consultation_requests cr
       LEFT JOIN programs p ON cr.interested_program_id = p.id
       LEFT JOIN admission_methods am ON cr.interested_method_id = am.id
       WHERE cr.candidate_user_id = ?
          OR (cr.candidate_email IS NOT NULL AND cr.candidate_email = ?)
          OR (cr.candidate_phone IS NOT NULL AND cr.candidate_phone != '' AND cr.candidate_phone = ?)
       ORDER BY cr.created_at DESC`,
      [userId, userEmail || '', userPhone || '']
    );

    return res.json({ success: true, data: requests });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy danh sách hồ sơ tư vấn');
  }
}

/**
 * Cán bộ tuyển sinh & Admin xem danh sách toàn bộ hồ sơ đăng ký tư vấn
 */
export async function getStaffConsultations(req: Request, res: Response) {
  try {
    const { status, programId, search } = req.query;
    let sql = `
      SELECT cr.id, cr.candidate_name, cr.candidate_phone, cr.candidate_email,
             cr.high_school, cr.province, cr.status, cr.notes, cr.created_at,
             p.name as program_name, p.code as program_code,
             am.name as method_name
      FROM consultation_requests cr
      LEFT JOIN programs p ON cr.interested_program_id = p.id
      LEFT JOIN admission_methods am ON cr.interested_method_id = am.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (status && typeof status === 'string') {
      sql += ` AND cr.status = ?`;
      params.push(status);
    }

    if (programId) {
      sql += ` AND cr.interested_program_id = ?`;
      params.push(Number(programId));
    }

    if (search && typeof search === 'string') {
      sql += ` AND (cr.candidate_name LIKE ? OR cr.candidate_phone LIKE ? OR cr.high_school LIKE ? OR cr.candidate_email LIKE ? OR cr.id = ?)`;
      const kw = `%${search.trim()}%`;
      const idVal = Number(search.trim()) || 0;
      params.push(kw, kw, kw, kw, idVal);
    }

    sql += ` ORDER BY cr.created_at DESC LIMIT 100`;

    const requests = await dbQuery(sql, params);
    return res.json({ success: true, data: requests });
  } catch (error) {
    return sendInternalServerError(res, error, 'Danh sách tư vấn dành cho cán bộ');
  }
}

/**
 * Cán bộ tuyển sinh cập nhật trạng thái và thêm ghi chú tư vấn
 */
export async function updateConsultationStatus(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { status, note, callResult } = req.body;
    const staffId = Number((req as any).user?.sub);

    const validStatuses = ['pending', 'in_progress', 'contacted', 'enrolled', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Trạng thái không hợp lệ.' });
    }

    await dbQuery(
      `UPDATE consultation_requests SET status = ? WHERE id = ?`,
      [status, Number(id)]
    );

    if (note && typeof note === 'string' && note.trim()) {
      await dbQuery(
        `INSERT INTO consultation_notes (consultation_request_id, staff_id, content, call_result)
         VALUES (?, ?, ?, ?)`,
        [Number(id), staffId, note.trim(), callResult || 'Đã tư vấn']
      );
    }

    return res.json({ success: true, message: 'Cập nhật trạng thái tư vấn thành công.' });
  } catch (error) {
    return sendInternalServerError(res, error, 'Cập nhật trạng thái tư vấn');
  }
}
