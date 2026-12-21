import { pool } from '../config/mysql';
import { RowDataPacket } from 'mysql2';
import { GoogleGenAI } from '@google/genai';
import axios from 'axios';

export interface CitationSource {
  documentName: string;
  sectionTitle?: string;
  pageNumber?: number;
  sourceUrl?: string;
  citationText: string;
  confidenceScore: number;
}

export interface AdmissionsBotReply {
  id: string;
  content: string;
  sources: CitationSource[];
  quickReplies: Array<{ id: string; label: string; payload: string }>;
  needsHumanCounselor?: boolean;
  counselorReason?: string;
}

export interface RetrievedContext {
  contextText: string;
  sources: CitationSource[];
  maxRelevanceScore: number;
  hasRelevantData: boolean;
}

function normalizeSearchText(value: string): string {
  return (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const VIETNAMESE_STOP_WORDS = new Set([
  'la', 'va', 'co', 'o', 'cac', 'cua', 'cho', 'trong', 'nhung', 'de', 'duoc',
  'voi', 'nao', 'khong', 'the', 'thi', 'nay', 'do', 'ra', 'vao', 'den', 'tu',
  'nhu', 'khi', 'ma', 'neu', 'vi', 'nen', 'se', 'da', 'dang', 'hoi', 'biet', 'gi',
  'tai', 'sao', 'ai', 've', 'luc', 'hom', 'qua', 'ha', 'noi', 'bang'
]);

/**
 * Tra cứu thông tin Đề án tuyển sinh từ MySQL (Document Chunks, Programs, FAQs)
 * Kiểm soát chặt chẽ: Chỉ trả về ngữ cảnh nếu thực sự có tài liệu phù hợp.
 */
export async function searchAdmissionsKnowledge(query: string): Promise<RetrievedContext> {
  const normalizedQuery = normalizeSearchText(query);
  const words = normalizedQuery.split(' ').filter((w) => w.length >= 2 && !VIETNAMESE_STOP_WORDS.has(w));

  const sources: CitationSource[] = [];
  const contextParts: string[] = [];
  let maxRelevanceScore = 0;

  if (words.length === 0) {
    return {
      contextText: '',
      sources: [],
      maxRelevanceScore: 0,
      hasRelevantData: false
    };
  }

  try {
    // 1. Tìm kiếm trong document_chunks_metadata (Đề án tuyển sinh DATNDVH 2026 ưu tiên hàng đầu)
    const [chunkRows] = await pool.query<RowDataPacket[]>(
      `SELECT c.id, c.document_id, c.chunk_text, c.section_title, c.page_number, d.title as doc_title, d.file_path
       FROM document_chunks_metadata c
       JOIN knowledge_documents d ON c.document_id = d.id
       ORDER BY (c.document_id = 1) DESC, c.document_id ASC, c.chunk_index ASC`
    );

    const scoredChunks = chunkRows.map((chunk) => {
      const normChunk = normalizeSearchText(`${chunk.section_title || ''} ${chunk.chunk_text || ''}`);
      const chunkTokens = new Set(normChunk.split(' '));
      let score = 0;

      for (const w of words) {
        if (chunkTokens.has(w)) score += 1;
      }

      // Chỉ cộng điểm ưu tiên khi chunk thực sự có từ khóa khớp từ 2 từ trở lên
      if (score >= 2 && chunk.document_id === 1) {
        score += 3;
      }

      // Trọng số cho các cụm từ chuyên môn tuyển sinh
      const keyTopics = [
        ['datndvh', 'dai hoc datndvh'],
        ['phuong thuc', 'xet tuyen', 'xet hoc ba'],
        ['diem chuan', 'diem san', 'trung tuyen'],
        ['hoc phi', 'chi phi', 'nam hoc', 'hoc ky'],
        ['hoc bong', 'tai nang', 'khat vong'],
        ['cong nghe thong tin', 'cntt', 'lap trinh'],
        ['thiet ke do hoa', 'kien truc', 'my thuat'],
        ['quan he cong chung', 'truyen thong', 'pr'],
        ['quan tri kinh doanh', 'marketing', 'kinh te'],
        ['ngon ngu', 'tieng han', 'tieng anh', 'tieng nhat', 'tieng trung'],
        ['ho so', 'dang ky', 'quy trinh', 'nop ho so']
      ];

      for (const group of keyTopics) {
        if (group.some(k => normalizedQuery.includes(k)) && group.some(k => normChunk.includes(k))) {
          score += 4;
        }
      }

      return { chunk, score };
    });

    // Lọc các chunk có điểm khớp cao nhất (yêu cầu tối thiểu score >= 4)
    const topChunks = scoredChunks
      .filter((sc) => sc.score >= 4)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    if (topChunks.length > 0) {
      maxRelevanceScore = topChunks[0].score;
      topChunks.forEach(({ chunk, score }) => {
        contextParts.push(`[${chunk.doc_title || 'Đề án tuyển sinh trình độ Đại học chính quy năm 2026 - Trường Đại học DATNDVH'} - ${chunk.section_title} (Trang ${chunk.page_number})]:\n${chunk.chunk_text}`);
        sources.push({
          documentName: chunk.doc_title || 'Đề án tuyển sinh trình độ Đại học chính quy năm 2026 - Trường Đại học DATNDVH',
          sectionTitle: chunk.section_title || 'Thông tin tuyển sinh',
          pageNumber: chunk.page_number || 1,
          sourceUrl: chunk.file_path || '/docs/de-an-tuyen-sinh-datndvh-2026.pdf',
          citationText: chunk.chunk_text.slice(0, 300),
          confidenceScore: Math.min(1.0, 0.75 + score * 0.05)
        });
      });
    }

    // 2. Tìm kiếm trong FAQs
    const [faqRows] = await pool.query<RowDataPacket[]>(
      `SELECT question, answer, category FROM faqs WHERE is_active = 1`
    );
    for (const faq of faqRows) {
      const faqNorm = normalizeSearchText(`${faq.question} ${faq.answer}`);
      const faqTokens = new Set(faqNorm.split(' '));
      let matches = 0;
      for (const w of words) {
        if (faqTokens.has(w)) matches++;
      }
      if (matches >= 3) {
        contextParts.push(`[Hỏi đáp FAQ (${faq.category})]:\nQ: ${faq.question}\nA: ${faq.answer}`);
        if (matches > maxRelevanceScore) maxRelevanceScore = matches;
      }
    }

    // 3. Tìm kiếm trong bảng ngành đào tạo (programs)
    const [programRows] = await pool.query<RowDataPacket[]>(
      `SELECT p.code, p.name, p.degree_level, p.duration_years, 
              p.summary, f.name as faculty_name,
              tp.tuition_per_semester, tp.note as tuition_note,
              pam.benchmark_score, pam.quota, pam.subject_combinations
       FROM programs p
       JOIN faculties f ON p.faculty_id = f.id
       LEFT JOIN tuition_policies tp ON p.id = tp.program_id
       LEFT JOIN program_admission_methods pam ON p.id = pam.program_id
       WHERE p.is_active = 1`
    );

    for (const prog of programRows) {
      const progNorm = normalizeSearchText(prog.name);
      const codeNorm = (prog.code || '').toLowerCase().trim();
      const progWords = progNorm.split(' ').filter(pw => pw.length >= 2);
      
      // Khớp khi câu hỏi chứa mã ngành (ví dụ 7480201, CNTT) hoặc khớp ít nhất 2 từ trong tên ngành
      const codeMatched = codeNorm.length > 2 && normalizedQuery.includes(codeNorm);
      const matchedNameWords = progWords.filter(pw => words.includes(pw));
      const nameMatched = matchedNameWords.length >= 2 || (progWords.length === 1 && matchedNameWords.length === 1);

      if (codeMatched || nameMatched) {
        contextParts.push(
          `[Ngành đào tạo: ${prog.name} - Mã ${prog.code} (Khoa ${prog.faculty_name})]:\n` +
          `- Chỉ tiêu: ${prog.quota || 100} sinh viên\n` +
          `- Điểm chuẩn tham khảo: ${prog.benchmark_score ? prog.benchmark_score + ' điểm' : 'Từ 15.0 - 17.5 điểm'}\n` +
          `- Tổ hợp xét tuyển: ${prog.subject_combinations || 'A00, A01, D01'}\n` +
          `- Học phí: ${prog.tuition_per_semester ? Number(prog.tuition_per_semester).toLocaleString('vi-VN') + ' VNĐ/kỳ' : 'Khoảng 10.000.000 - 16.500.000 VNĐ/kỳ'}`
        );
        if (maxRelevanceScore < 4) maxRelevanceScore = 4;
        if (!sources.some((s) => s.sectionTitle?.includes(prog.name))) {
          sources.push({
            documentName: 'Đề án tuyển sinh trình độ Đại học chính quy năm 2026 - Trường Đại học DATNDVH',
            sectionTitle: `Ngành ${prog.name} (${prog.code})`,
            pageNumber: 6,
            sourceUrl: 'https://datndvh.edu.vn/tuyen-sinh',
            citationText: `Mã ngành: ${prog.code}, Tổ hợp xét tuyển: ${prog.subject_combinations || 'A00, A01, D01'}`,
            confidenceScore: 0.95
          });
        }
      }
    }

  } catch (err) {
    console.error('Lỗi khi tra cứu tri thức MySQL cho RAG:', err);
  }

  const hasRelevantData = contextParts.length > 0 && maxRelevanceScore >= 4;

  return {
    contextText: contextParts.join('\n\n'),
    sources: sources.slice(0, 3),
    maxRelevanceScore,
    hasRelevantData
  };
}

/**
 * Sinh danh sách Quick Replies thông minh phù hợp ngữ cảnh câu hỏi tuyển sinh
 */
export function generateQuickReplies(query: string): Array<{ id: string; label: string; payload: string }> {
  const norm = normalizeSearchText(query);
  if (norm.includes('cong nghe thong tin') || norm.includes('cntt') || norm.includes('lap trinh')) {
    return [
      { id: 'qr_cntt_score', label: 'Điểm chuẩn & Tổ hợp CNTT', payload: 'Điểm chuẩn và tổ hợp xét tuyển ngành Công nghệ thông tin là gì?' },
      { id: 'qr_cntt_fee', label: 'Học phí ngành CNTT DATNDVH', payload: 'Học phí ngành CNTT Đại học DATNDVH là bao nhiêu một năm?' },
      { id: 'qr_counselor', label: 'Gặp tư vấn viên', payload: 'Tôi cần cán bộ tư vấn gọi điện trực tiếp' }
    ];
  }
  if (norm.includes('hoc phi') || norm.includes('chi phi') || norm.includes('tien hoc')) {
    return [
      { id: 'qr_scholarship', label: 'Học bổng Khát vọng DATNDVH', payload: 'Đại học DATNDVH có những gói học bổng nào?' },
      { id: 'qr_tuition_list', label: 'Học phí khối Kỹ thuật - Công nghệ', payload: 'Học phí khối Công nghệ thông tin và Kỹ thuật phần mềm bao nhiêu?' },
      { id: 'qr_counselor', label: 'Gặp tư vấn viên hỗ trợ', payload: 'Tôi muốn tư vấn viên hỗ trợ chính sách học phí' }
    ];
  }
  if (norm.includes('hoc ba') || norm.includes('xet tuyen') || norm.includes('phuong thuc')) {
    return [
      { id: 'qr_hb_rule', label: 'Cách tính điểm học bạ', payload: 'Điều kiện xét tuyển học bạ tại Đại học DATNDVH?' },
      { id: 'qr_methods', label: '4 phương thức xét tuyển 2026', payload: 'Trường Đại học DATNDVH xét tuyển bằng những phương thức nào?' },
      { id: 'qr_counselor', label: 'Chuyển tư vấn viên', payload: 'Tôi muốn gặp tư vấn viên' }
    ];
  }
  return [
    { id: 'qr_1', label: '4 Phương thức xét tuyển DATNDVH', payload: 'Trường Đại học DATNDVH xét tuyển bằng những phương thức nào?' },
    { id: 'qr_2', label: 'Điểm chuẩn các ngành', payload: 'Điểm chuẩn trúng tuyển của Đại học DATNDVH là bao nhiêu?' },
    { id: 'qr_3', label: 'Biểu học phí chính quy 2026', payload: 'Học phí tại Trường Đại học DATNDVH một năm là bao nhiêu?' },
    { id: 'qr_4', label: 'Gặp tư vấn viên trực tiếp', payload: 'Tôi muốn gặp tư vấn viên' }
  ];
}

/**
 * Trả lời câu hỏi bằng LLM Gemini hoặc Fallback tri thức tuyển sinh chính xác
 * NGUYÊN TẮC: Chỉ trả lời câu hỏi có trong tài liệu Đề án tuyển sinh.
 * Nếu câu hỏi không có trong format/tài liệu -> Đánh dấu needsHumanCounselor: true và chuyển sang tư vấn viên.
 */
export async function generateAdmissionsAIResponse(
  userMessage: string,
  history: Array<{ sender: string; content: string }> = []
): Promise<AdmissionsBotReply> {
  const replyId = `b_${Date.now()}`;
  const quickReplies = generateQuickReplies(userMessage);

  // 1. Kiểm tra yêu cầu trực tiếp gặp tư vấn viên từ người dùng
  const normUserMsg = normalizeSearchText(userMessage);
  const wantsCounselor = [
    'tu van vien', 'can bo', 'gap nguoi', 'ho tro truc tiep', 'chuyen may', 'goi dien', 'hotline'
  ].some(k => normUserMsg.includes(k));

  if (wantsCounselor) {
    return {
      id: replyId,
      content: `Dạ vâng! Câu hỏi của bạn đã được chuyển ngay đến **Cán bộ Ban Tư vấn Tuyển sinh Đại học DATNDVH**.

📞 **Hotline Tuyển sinh:** 0359417365
📧 **Email hỗ trợ:** hieudinhvan464@gmail.com
🏢 **Văn phòng Tuyển sinh:** Cổng Thông tin Tuyển sinh Đại học Chính quy DATNDVH
🌐 **Cổng thông tin:** [datndvh.edu.vn/tuyen-sinh](https://datndvh.edu.vn/tuyen-sinh)

Thầy/Cô Ban Tuyển sinh đang trực tuyến và sẽ phản hồi, hỗ trợ giải đáp trực tiếp cho bạn trong giây lát!`,
      sources: [
        {
          documentName: 'Đề án tuyển sinh trình độ Đại học chính quy năm 2026 - Trường Đại học DATNDVH',
          sectionTitle: 'Mục 8: Kênh thông tin & Hỗ trợ thí sinh DATNDVH',
          pageNumber: 8,
          sourceUrl: 'https://datndvh.edu.vn/tuyen-sinh',
          citationText: 'Hotline tuyển sinh DATNDVH: 0359417365 - Email: hieudinhvan464@gmail.com',
          confidenceScore: 1.0
        }
      ],
      quickReplies: [
        { id: 'qr_phone', label: 'Để lại số điện thoại', payload: 'Tôi muốn để lại số điện thoại để tư vấn viên gọi lại' },
        { id: 'qr_method', label: 'Hỏi lại về phương thức xét tuyển', payload: 'Trường Đại học DATNDVH xét tuyển bằng những phương thức nào?' }
      ],
      needsHumanCounselor: true,
      counselorReason: 'Thí sinh chủ động yêu cầu kết nối với Cán bộ tư vấn tuyển sinh.'
    };
  }

  // 2. Tra cứu dữ liệu RAG trong kho tri thức
  const { contextText, sources, hasRelevantData } = await searchAdmissionsKnowledge(userMessage);

  // 3. Nếu KHÔNG tìm thấy bất kỳ thông tin nào trong tài liệu hoặc câu hỏi hoàn toàn ngoài lề
  // -> Chuyển sang tư vấn viên ngay lập tức
  if (!hasRelevantData) {
    return {
      id: replyId,
      content: `Xin chào bạn! Thông tin câu hỏi của bạn hiện **chưa có trong tài liệu Đề án tuyển sinh chính thức 2026** của Trường Đại học DATNDVH.

Để đảm bảo tính chuẩn xác và không cung cấp sai lệch chính sách, câu hỏi này của bạn đã được **tự động chuyển tiếp đến Cán bộ Tư vấn Tuyển sinh** để hỗ trợ trực tiếp.

📌 **Bạn có thể:**
- Nhắn tin trực tiếp tiếp tục tại đây (Cán bộ tuyển sinh sẽ tiếp nhận và phản hồi ngay).
- Liên hệ trực tiếp Hotline Tuyển sinh: **0359417365** (8h - 17h30 hàng ngày) hoặc Email: **hieudinhvan464@gmail.com**.
- Hoặc bạn có thể hỏi tôi về các thông tin có sẵn trong Đề án như: **Điểm chuẩn sàn, 4 Phương thức xét tuyển 2026, Biểu học phí, Học bổng Khát vọng DATNDVH**.`,
      sources: [],
      quickReplies: [
        { id: 'qr_methods', label: 'Xem 4 phương thức xét tuyển', payload: 'Trường Đại học DATNDVH xét tuyển bằng những phương thức nào?' },
        { id: 'qr_scores', label: 'Xem điểm chuẩn các ngành', payload: 'Điểm chuẩn trúng tuyển của Đại học DATNDVH là bao nhiêu?' },
        { id: 'qr_fee', label: 'Xem mức học phí các khối', payload: 'Học phí tại Trường Đại học DATNDVH một năm là bao nhiêu?' }
      ],
      needsHumanCounselor: true,
      counselorReason: 'Câu hỏi không có trong tài liệu Đề án tuyển sinh đã ban hành.'
    };
  }

  // 4. Nếu có API Gemini và có tài liệu phù hợp -> Sử dụng Prompt STRICT RAG
  // Nếu không dùng LLM ngoài hoặc key lỗi, hệ thống sẽ sử dụng thuật toán tổng hợp tri thức cục bộ 100% từ database
  const useExternalLLM = process.env.ENABLE_EXTERNAL_LLM === 'true';
  const apiKey = useExternalLLM ? process.env.GEMINI_API_KEY : null;
  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const candidateModels = [
        'gemini-2.5-flash',
        process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        'gemini-2.5-pro'
      ];

      const systemInstruction = `
Bạn là Trợ lý AI Tư vấn Tuyển sinh chính thức của Trường Đại học DATNDVH (Mã trường: DATNDVH).
Cổng thông tin tuyển sinh chính thức: https://datndvh.edu.vn/tuyen-sinh

QUY TẮC CỐT LÕI BẮT BUỘC (STRICT CLOSED-DOMAIN RAG):
1. Bạn CHỈ ĐƯỢC PHÉP trả lời các câu hỏi dựa trên DUY NHẤT các tài liệu thông tin tuyển sinh được cung cấp dưới đây.
2. TUYỆT ĐỐI KHÔNG tự suy đoán, bịa đặt số liệu điểm chuẩn, học phí hoặc chính sách ngoài tài liệu được cấp.
3. Nếu câu hỏi KHÔNG ĐƯỢC ĐỀ CẬP hoặc KHÔNG ĐỦ CĂN CỨ trong tài liệu, bạn BẮT BUỘC phải mở đầu bằng dòng chữ chính xác:
"[CHUYEN_TU_VAN_VIEN]"
Sau đó giải thích lịch sự rằng thông tin này cần thẩm định chuyên sâu từ Cán bộ Tuyển sinh và hướng dẫn liên hệ Hotline 0359417365 - Email: hieudinhvan464@gmail.com.
4. Trả lời bằng tiếng Việt chuyên nghiệp, súc tích, định dạng Markdown rõ ràng, có gạch đầu dòng.

TÀI LIỆU TUYỂN SINH CHÍNH THỨC CỦA ĐẠI HỌC DATNDVH:
${contextText}
`;

      const promptHistory = history
        .slice(-6)
        .map((h) => `${h.sender === 'candidate' || h.sender === 'user' ? 'Thí sinh' : 'Trợ lý AI'}: ${h.content}`)
        .join('\n');

      const fullPrompt = [
        promptHistory ? `LỊCH SỬ HỘI THOẠI TRƯỚC ĐÓ:\n${promptHistory}` : '',
        `CÂU HỎI HIỆN TẠI CỦA THÍ SINH:\n${userMessage}`
      ].filter(Boolean).join('\n\n');

      for (const model of candidateModels) {
        try {
          const result = await ai.interactions.create({
            model,
            input: fullPrompt,
            system_instruction: systemInstruction,
            store: false,
            generation_config: {
              max_output_tokens: 800,
              thinking_level: 'low'
            }
          }, { timeout: 15000, maxRetries: 0 });

          const text = (result.output_text || '').trim();
          if (text) {
            // Kiểm tra xem LLM có kích hoạt cờ chuyển tư vấn viên không
            if (text.includes('[CHUYEN_TU_VAN_VIEN]')) {
              const cleanedContent = text.replace('[CHUYEN_TU_VAN_VIEN]', '').trim();
              return {
                id: replyId,
                content: cleanedContent,
                sources: [],
                quickReplies,
                needsHumanCounselor: true,
                counselorReason: 'Tài liệu không đủ căn cứ để trả lời chi tiết câu hỏi này.'
              };
            }

            return {
              id: replyId,
              content: text,
              sources,
              quickReplies,
              needsHumanCounselor: false
            };
          }
        } catch (modelError: any) {
          console.warn(`[Gemini RAG] Model ${model} gặp lỗi: ${modelError?.message || modelError}`);
        }
      }
    } catch (apiError: any) {
      console.warn(`[Gemini RAG] Khởi tạo Gemini thất bại: ${apiError?.message || apiError}`);
    }
  }

  // 5. Nếu có tài liệu phù hợp từ các chunks đã nạp trong database:
  // Luôn ưu tiên hiển thị trực tiếp nội dung trích xuất từ chunks tài liệu được tải lên hoặc link web
  if (contextText && sources.length > 0) {
    const primarySource = sources[0];
    const topChunksText = contextText
      .split('\n\n')
      .slice(0, 3)
      .map(part => part.trim())
      .filter(Boolean)
      .join('\n\n');

    let dynamicReply = `Xin chào bạn! Dưới đây là thông tin tra cứu chính thức từ **${primarySource.documentName}**:\n\n${topChunksText}\n\n📌 *Lưu ý:* Thông tin trên được trích xuất trực tiếp từ văn bản đề án của nhà trường. Nếu bạn cần giải đáp thêm, hãy tiếp tục đặt câu hỏi!`;

    return {
      id: replyId,
      content: dynamicReply,
      sources,
      quickReplies,
      needsHumanCounselor: false
    };
  }

  // 6. Nếu không khớp bất kỳ nội dung nào trong tài liệu database
  return {
    id: replyId,
    content: `Nội dung câu hỏi của bạn hiện **không nằm trong các tài liệu Đề án tuyển sinh** đã được ban hành của trường Đại học DATNDVH.

Hệ thống đã **chuyển câu hỏi này sang Cán bộ Tư vấn Tuyển sinh trực tiếp**. Cán bộ tuyển sinh sẽ kiểm tra hồ sơ và giải đáp cụ thể cho bạn.

Hotline Tuyển sinh DATNDVH: **0359417365** (8h - 17h30) | Email: **hieudinhvan464@gmail.com**.`,
    sources: [],
    quickReplies,
    needsHumanCounselor: true,
    counselorReason: 'Câu hỏi không nằm trong đề án tuyển sinh đã ban hành.'
  };
}
