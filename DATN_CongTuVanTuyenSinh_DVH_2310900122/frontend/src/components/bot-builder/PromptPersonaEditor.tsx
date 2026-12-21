import React, { useState } from 'react';
import { 
  Bot, 
  Sparkles, 
  Save, 
  RotateCcw, 
  Sliders, 
  MessageSquare, 
  ShieldCheck, 
  Check, 
  AlertCircle 
} from 'lucide-react';

export interface PersonaConfig {
  botName: string;
  tone: 'friendly' | 'academic' | 'professional';
  systemPrompt: string;
  greetingMessage: string;
  fallbackMessage: string;
  temperature: number; // 0.0 -> 1.0
  maxTokens: number;
  citationRequired: boolean;
}

const DEFAULT_PERSONA: PersonaConfig = {
  botName: 'UniAd AI - Trợ lý Tuyển sinh',
  tone: 'friendly',
  systemPrompt: `Bạn là Cố vấn Tuyển sinh Đại học thông minh của Trường Đại học DATNDVH. Nhiệm vụ của bạn là tư vấn cho thí sinh và phụ huynh về:
- Các ngành đào tạo, mã ngành, tổ hợp môn xét tuyển năm 2026.
- Phương thức xét tuyển: học bạ THPT, điểm thi tốt nghiệp, thi ĐGNL.
- Học phí, chính sách miễn giảm và các gói học bổng tài năng.
- Thủ tục nộp hồ sơ, thời hạn xét tuyển và cơ hội nghề nghiệp.

Quy tắc bắt buộc:
1. Chỉ cung cấp thông tin dựa trên Đề án tuyển sinh chính thức được nạp trong cơ sở tri thức RAG.
2. Luôn giữ thái độ thân thiện, nhiệt tình, chuẩn mực sư phạm, xưng hô 'Em' hoặc 'Mình' và gọi thí sinh là 'bạn' hoặc 'em'.
3. Nếu không tìm thấy thông tin hoặc câu hỏi ngoài phạm vi, hãy hướng dẫn thí sinh để lại số điện thoại hoặc liên hệ hotline để Cán bộ tuyển sinh hỗ trợ trực tiếp.`,
  greetingMessage: 'Xin chào bạn! Mình là Trợ lý AI Tuyển sinh 2026. Bạn đang quan tâm đến ngành học hay phương thức xét tuyển nào của trường hôm nay?',
  fallbackMessage: 'Thông tin này hiện chưa có trong Đề án tuyển sinh chính thức 2026. Bạn có thể để lại số điện thoại hoặc nhấn "Gặp cán bộ tư vấn" để được thầy cô phòng tuyển sinh giải đáp chi tiết nhé!',
  temperature: 0.3,
  maxTokens: 1024,
  citationRequired: true
};

interface PromptPersonaEditorProps {
  initialConfig?: Partial<PersonaConfig>;
  onSave?: (config: PersonaConfig) => void;
}

export const PromptPersonaEditor: React.FC<PromptPersonaEditorProps> = ({
  initialConfig,
  onSave
}) => {
  const [config, setConfig] = useState<PersonaConfig>({
    ...DEFAULT_PERSONA,
    ...initialConfig
  });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    if (onSave) onSave(config);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    setConfig(DEFAULT_PERSONA);
  };

  return (
    <div className="bg-white rounded-md border border-slate-200 p-5 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-blue-900" />
            <h3 className="font-semibold text-slate-900 text-base">
              Cấu hình Trợ lý AI & Giọng điệu tư vấn
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Thiết lập phong cách ứng xử, hướng dẫn hệ thống (System Prompt) và thông điệp chào đón thí sinh
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            type="button"
            className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded border border-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Khôi phục mặc định
          </button>
          <button
            onClick={handleSave}
            type="button"
            className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-900 hover:bg-blue-800 rounded flex items-center gap-1.5 shadow-xs transition-colors"
          >
            {saved ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" /> Đã lưu thành công
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" /> Lưu cấu hình AI
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Tên & Phong cách */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Tên hiển thị của Trợ lý AI
          </label>
          <input
            type="text"
            value={config.botName}
            onChange={(e) => setConfig({ ...config, botName: e.target.value })}
            className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:border-blue-900 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Giọng điệu (Tone of Voice)
          </label>
          <select
            value={config.tone}
            onChange={(e) => setConfig({ ...config, tone: e.target.value as PersonaConfig['tone'] })}
            className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:border-blue-900 focus:outline-none"
          >
            <option value="friendly">Thân thiện, gần gũi, khích lệ thí sinh (Khuyên dùng)</option>
            <option value="academic">Chuẩn mực, học thuật & sư phạm cao</option>
            <option value="professional">Chuyên nghiệp, ngắn gọn & súc tích</option>
          </select>
        </div>

        {/* Lời chào mở đầu */}
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Lời chào mở đầu (Greeting Message)
          </label>
          <textarea
            rows={2}
            value={config.greetingMessage}
            onChange={(e) => setConfig({ ...config, greetingMessage: e.target.value })}
            className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:border-blue-900 focus:outline-none leading-relaxed"
          />
        </div>

        {/* System Prompt */}
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
            <span>Chỉ dẫn hệ thống cốt lõi (System Prompt RAG)</span>
            <span className="text-[11px] font-normal text-slate-400">
              Kiểm soát tính chính xác và thái độ trả lời
            </span>
          </label>
          <textarea
            rows={6}
            value={config.systemPrompt}
            onChange={(e) => setConfig({ ...config, systemPrompt: e.target.value })}
            className="w-full font-mono text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:border-blue-900 focus:outline-none leading-relaxed"
          />
        </div>

        {/* Thông báo Fallback khi không có dữ liệu */}
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Phản hồi Fallback khi câu hỏi không có trong Đề án tuyển sinh
          </label>
          <textarea
            rows={2}
            value={config.fallbackMessage}
            onChange={(e) => setConfig({ ...config, fallbackMessage: e.target.value })}
            className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:border-blue-900 focus:outline-none leading-relaxed"
          />
        </div>

        {/* Cấu hình tham số AI */}
        <div className="p-3 rounded bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-slate-700">Độ sáng tạo (Temperature):</span>
            <span className="font-mono font-bold text-blue-900">{config.temperature}</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={config.temperature}
            onChange={(e) => setConfig({ ...config, temperature: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-slate-200 rounded-lg cursor-pointer accent-blue-900"
          />
          <p className="text-[11px] text-slate-400 mt-1">
            Thấp (0.1–0.3) cho tư vấn tuyển sinh để đảm bảo bám sát dữ liệu chính thức, tránh ảo giác.
          </p>
        </div>

        {/* Yêu cầu trích dẫn */}
        <div className="p-3 rounded bg-slate-50 border border-slate-200 flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-700">Bắt buộc kèm nguồn trích dẫn</span>
            <span className="text-[11px] text-slate-400">Hiển thị tên tài liệu và điều khoản Đề án tuyển sinh</span>
          </div>
          <input
            type="checkbox"
            checked={config.citationRequired}
            onChange={(e) => setConfig({ ...config, citationRequired: e.target.checked })}
            className="w-4 h-4 rounded text-blue-900 border-slate-300 focus:ring-blue-900"
          />
        </div>
      </div>
    </div>
  );
};
