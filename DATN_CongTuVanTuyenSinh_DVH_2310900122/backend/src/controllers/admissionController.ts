import { Request, Response } from 'express';
import { dbQuery, dbQueryOne } from '../config/mysql';
import { sendInternalServerError } from '../httpErrors';
import { logAuditEvent } from './adminController';

/**
 * Lấy danh sách tất cả các khoa đào tạo của Đại học DATNDVH
 */
export async function getFaculties(_req: Request, res: Response) {
  try {
    const faculties = await dbQuery(
      `SELECT id, code, name, slug, description, dean_name, contact_email, contact_phone 
       FROM faculties 
       WHERE is_active = 1 
       ORDER BY id ASC`
    );
    return res.json({ success: true, data: faculties });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy danh sách khoa đào tạo');
  }
}

/**
 * Lấy chi tiết 1 khoa theo ID hoặc Slug và các ngành đào tạo thuộc khoa
 */
export async function getFacultyBySlug(req: Request, res: Response) {
  const rawParam = req.params.slug || req.params.id;
  const param = Array.isArray(rawParam) ? rawParam[0] : (rawParam || '');
  try {
    const isNumeric = /^\d+$/.test(param);
    const faculty: any = await dbQueryOne(
      `SELECT * FROM faculties WHERE ${isNumeric ? 'id = ?' : 'slug = ?'} AND is_active = 1`,
      [isNumeric ? Number(param) : param]
    );

    if (!faculty) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy khoa đào tạo.' });
    }

    const programs = await dbQuery(
      `SELECT id, code, name, slug, degree_level, duration_years, summary 
       FROM programs 
       WHERE faculty_id = ? AND is_active = 1 
       ORDER BY name ASC`,
      [faculty.id]
    );

    return res.json({
      success: true,
      data: {
        ...faculty,
        programs
      }
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy chi tiết khoa đào tạo');
  }
}

/**
 * Tra cứu danh sách ngành học (hỗ trợ lọc từ khóa, khoa, phân trang)
 */
export async function getPrograms(req: Request, res: Response) {
  try {
    const { keyword, facultyId, page, limit } = req.query;
    let sql = `
      SELECT p.id, p.code, p.name, p.slug, p.degree_level, p.duration_years, p.summary,
             f.id as faculty_id, f.name as faculty_name, f.code as faculty_code,
             GROUP_CONCAT(DISTINCT pam.subject_combinations SEPARATOR ', ') as subject_combinations
      FROM programs p
      JOIN faculties f ON p.faculty_id = f.id
      LEFT JOIN program_admission_methods pam ON pam.program_id = p.id
      WHERE p.is_active = 1
    `;
    const params: any[] = [];

    if (keyword && typeof keyword === 'string') {
      sql += ` AND (p.name LIKE ? OR p.code LIKE ? OR p.summary LIKE ? OR f.code LIKE ? OR f.name LIKE ? OR pam.subject_combinations LIKE ?)`;
      const kw = `%${keyword.trim()}%`;
      params.push(kw, kw, kw, kw, kw, kw);
    }

    if (facultyId) {
      sql += ` AND p.faculty_id = ?`;
      params.push(Number(facultyId));
    }

    sql += ` GROUP BY p.id ORDER BY p.id ASC`;

    if (page && limit) {
      const pageNum = Math.max(1, Number(page));
      const limitNum = Math.min(100, Math.max(1, Number(limit)));
      const offset = (pageNum - 1) * limitNum;
      sql += ` LIMIT ? OFFSET ?`;
      params.push(limitNum, offset);
    }

    const programs = await dbQuery(sql, params);
    return res.json({ success: true, data: programs });
  } catch (error) {
    return sendInternalServerError(res, error, 'Tra cứu danh sách ngành học');
  }
}

/**
 * Lấy thông tin chi tiết một ngành học theo Slug hoặc ID
 */
export async function getProgramBySlug(req: Request, res: Response) {
  const rawParam = req.params.slug || req.params.id;
  const param = Array.isArray(rawParam) ? rawParam[0] : (rawParam || '');
  try {
    const isNumeric = /^\d+$/.test(param);
    const program: any = await dbQueryOne(
      `SELECT p.*, f.name as faculty_name, f.code as faculty_code
       FROM programs p
       JOIN faculties f ON p.faculty_id = f.id
       WHERE ${isNumeric ? 'p.id = ?' : 'p.slug = ?'} AND p.is_active = 1`,
      [isNumeric ? Number(param) : param]
    );

    if (!program) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy ngành đào tạo.' });
    }

    // Lấy các phương thức xét tuyển của ngành trong năm hiện hành
    const admissionMethods = await dbQuery(
      `SELECT pam.subject_combinations, pam.benchmark_score, pam.quota, pam.admission_criteria,
              am.code as method_code, am.name as method_name, am.description as method_description,
              ay.year as admission_year
       FROM program_admission_methods pam
       JOIN admission_methods am ON pam.admission_method_id = am.id
       JOIN admission_years ay ON pam.admission_year_id = ay.id
       WHERE pam.program_id = ? AND ay.is_current = 1`,
      [program.id]
    );

    // Lấy thông tin học phí
    const tuition = await dbQueryOne(
      `SELECT tp.tuition_per_semester, tp.tuition_per_credit, tp.note, ay.year
       FROM tuition_policies tp
       JOIN admission_years ay ON tp.admission_year_id = ay.id
       WHERE tp.program_id = ? AND ay.is_current = 1`,
      [program.id]
    );

    return res.json({
      success: true,
      data: {
        ...program,
        admissionMethods,
        tuition
      }
    });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy chi tiết ngành học');
  }
}

/**
 * Lấy danh sách các phương thức xét tuyển tuyển sinh
 */
export async function getAdmissionMethods(_req: Request, res: Response) {
  try {
    const methods = await dbQuery(
      `SELECT id, code, name, description FROM admission_methods WHERE is_active = 1 ORDER BY id ASC`
    );
    return res.json({ success: true, data: methods });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy danh sách phương thức xét tuyển');
  }
}

/**
 * Lấy danh sách các năm tuyển sinh
 */
export async function getAdmissionYears(_req: Request, res: Response) {
  try {
    const years = await dbQuery(
      `SELECT id, year, title, start_date, end_date, is_current FROM admission_years ORDER BY year DESC`
    );
    return res.json({ success: true, data: years });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy danh sách năm tuyển sinh');
  }
}

/**
 * Lấy danh mục học bổng tuyển sinh hiện hành
 */
export async function getScholarships(_req: Request, res: Response) {
  try {
    const scholarships = await dbQuery(
      `SELECT s.id, s.title, s.scholarship_value, s.percentage, s.total_slots, s.conditions, ay.year
       FROM scholarships s
       JOIN admission_years ay ON s.admission_year_id = ay.id
       WHERE s.is_active = 1 AND ay.is_current = 1
       ORDER BY s.id ASC`
    );
    return res.json({ success: true, data: scholarships });
  } catch (error) {
    return sendInternalServerError(res, error, 'Lấy danh sách học bổng');
  }
}

// =============================================================================
// ADMIN CRUD OPERATIONS FOR PROGRAMS, FACULTIES, SCHOLARSHIPS
// =============================================================================

export async function createProgram(req: Request, res: Response) {
  try {
    const { facultyId, code, name, slug, degreeLevel, durationYears, summary, curriculumDetails, careerProspects } = req.body;
    if (!facultyId || !code || !name || !slug) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp đầy đủ: khoa, mã ngành, tên ngành và slug.' });
    }

    const result = await dbQuery<any>(
      `INSERT INTO programs (faculty_id, code, name, slug, degree_level, duration_years, summary, curriculum_details, career_prospects, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [facultyId, code, name, slug, degreeLevel || 'Cử nhân', durationYears || 4, summary || '', curriculumDetails || '', careerProspects || '']
    );

    const newId = result.insertId;
    await logAuditEvent((req as any).user?.id, 'CREATE', 'program', String(newId), `Tạo ngành: ${name} (${code})`, req.ip);

    return res.status(201).json({ success: true, message: 'Tạo ngành đào tạo mới thành công!', id: newId });
  } catch (error) {
    return sendInternalServerError(res, error, 'Tạo ngành đào tạo mới');
  }
}

export async function updateProgram(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const { name, summary, curriculumDetails, careerProspects, durationYears, isActive } = req.body;

    await dbQuery(
      `UPDATE programs SET 
         name = COALESCE(?, name),
         summary = COALESCE(?, summary),
         curriculum_details = COALESCE(?, curriculum_details),
         career_prospects = COALESCE(?, career_prospects),
         duration_years = COALESCE(?, duration_years),
         is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [name, summary, curriculumDetails, careerProspects, durationYears, isActive, id]
    );

    await logAuditEvent((req as any).user?.id, 'UPDATE', 'program', String(id), `Cập nhật ngành ID: ${id}`, req.ip);
    return res.json({ success: true, message: 'Cập nhật ngành đào tạo thành công!' });
  } catch (error) {
    return sendInternalServerError(res, error, 'Cập nhật ngành đào tạo');
  }
}

export async function deleteProgram(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    await dbQuery('UPDATE programs SET is_active = 0 WHERE id = ?', [id]);
    await logAuditEvent((req as any).user?.id, 'DELETE', 'program', String(id), `Khóa ngành ID: ${id}`, req.ip);
    return res.json({ success: true, message: 'Đã ẩn ngành đào tạo thành công!' });
  } catch (error) {
    return sendInternalServerError(res, error, 'Xóa ngành đào tạo');
  }
}

export async function createFaculty(req: Request, res: Response) {
  try {
    const { code, name, slug, description, deanName, contactEmail, contactPhone } = req.body;
    if (!code || !name || !slug) {
      return res.status(400).json({ success: false, message: 'Mã khoa, tên khoa và slug là bắt buộc.' });
    }

    const result = await dbQuery<any>(
      `INSERT INTO faculties (code, name, slug, description, dean_name, contact_email, contact_phone, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [code, name, slug, description || '', deanName || '', contactEmail || '', contactPhone || '']
    );

    const newId = result.insertId;
    await logAuditEvent((req as any).user?.id, 'CREATE', 'faculty', String(newId), `Tạo khoa: ${name} (${code})`, req.ip);

    return res.status(201).json({ success: true, message: 'Tạo khoa mới thành công!', id: newId });
  } catch (error) {
    return sendInternalServerError(res, error, 'Tạo khoa đào tạo mới');
  }
}

export async function updateFaculty(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const { name, description, deanName, contactEmail, contactPhone, isActive } = req.body;

    await dbQuery(
      `UPDATE faculties SET 
         name = COALESCE(?, name),
         description = COALESCE(?, description),
         dean_name = COALESCE(?, dean_name),
         contact_email = COALESCE(?, contact_email),
         contact_phone = COALESCE(?, contact_phone),
         is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [name, description, deanName, contactEmail, contactPhone, isActive, id]
    );

    await logAuditEvent((req as any).user?.id, 'UPDATE', 'faculty', String(id), `Cập nhật khoa ID: ${id}`, req.ip);
    return res.json({ success: true, message: 'Cập nhật khoa thành công!' });
  } catch (error) {
    return sendInternalServerError(res, error, 'Cập nhật khoa');
  }
}

export async function createScholarship(req: Request, res: Response) {
  try {
    const { title, admissionYearId, scholarshipValue, percentage, totalSlots, conditions } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, message: 'Tiêu đề học bổng là bắt buộc.' });
    }

    const result = await dbQuery<any>(
      `INSERT INTO scholarships (admission_year_id, title, scholarship_value, percentage, total_slots, conditions, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [admissionYearId || 1, title, scholarshipValue || null, percentage || null, totalSlots || 50, conditions || '']
    );

    const newId = result.insertId;
    await logAuditEvent((req as any).user?.id, 'CREATE', 'scholarship', String(newId), `Tạo học bổng: ${title}`, req.ip);

    return res.status(201).json({ success: true, message: 'Tạo chính sách học bổng mới thành công!', id: newId });
  } catch (error) {
    return sendInternalServerError(res, error, 'Tạo học bổng mới');
  }
}
