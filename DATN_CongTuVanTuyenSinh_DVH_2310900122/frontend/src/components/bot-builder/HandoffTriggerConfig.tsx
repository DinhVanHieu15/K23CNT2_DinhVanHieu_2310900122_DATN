import React, { useState } from 'react';
import { 
  UserCheck, 
  PhoneCall, 
  Sliders, 
  Save, 
  Check, 
  BellRing, 
  Mail, 
  MessageSquare, 
  AlertTriangle 
} from 'lucide-react';

export interface HandoffConfig {
  enableAutoHandoff: boolean;
  confidenceThreshold: number; // e.g. 0.65
  unansweredConsecutiveCount: number; // e.g. 2
  detectPhoneEmail: boolean;
  detectUrgentKeywords: boolean;
  urgentKeywords: string;
  assignedTeam: 'all' | 'admissions_k23' | 'hotline_support';
  notifyChannels: {
    dashboardBell: boolean;
    emailOfficer: boolean;
    smsAlert: boolean;
  };
}

const DEFAULT_HANDOFF: HandoffConfig = {
  enableAutoHandoff: true,
  confidenceThreshold: 0.65,
  unansweredConsecutiveCount: 2,
  detectPhoneEmail: true,
  detectUrgentKeywords: true,
  urgentKeywords: 'gặp cán bộ, tư vấn trực tiếp, gọi điện cho em, hotline, gặp thầy cô, hồ sơ bị lỗi',
  assignedTeam: 'admissions_k23',
  notifyChannels: {
    dashboardBell: true,
    emailOfficer: true,
    smsAlert: false
  }
};

export const HandoffTriggerConfig: React.FC = () => {
  const [config, setConfig] = useState<HandoffConfig>(DEFAULT_HANDOFF);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="bg-white rounded-md border border-slate-200 p-5 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-indigo-600" />
            <h3 className="font-semibold text-slate-900 text-base">
              Quy tắc chuyển giao Cán bộ tư vấn (Human Handoff)
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Tự động chuyển tiếp thí sinh cho Cán bộ tuyển sinh khi AI không đủ căn cứ trả lời hoặc thí sinh yêu cầu
          </p>
        </div>

        <button
          onClick={handleSave}
          type="button"
          className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-900 hover:bg-blue-800 rounded flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
        >
          {saved ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-300" /> Đã lưu quy tắc
            </>
          ) : (
            <>
              <Save className="w-3.5 h-3.5" /> Lưu cấu hình
            </>
          )}
        </button>
      </div>

      <div className="space-y-4">
        {/* Bật/Tắt tính năng */}
        <div className="flex items-center justify-between p-3 rounded bg-indigo-50/50 border border-indigo-100">
          <div>
            <span className="text-xs font-bold text-slate-900">
              Kích hoạt chế độ Chuyển giao AI ➔ Cán bộ
            </span>
            <p className="text-[11px] text-slate-500">
              Khi được bật, hệ thống sẽ mở nút "Gặp cán bộ tư vấn" và tự động gửi thông báo đến ban tuyển sinh
            </p>
          </div>
          <input
            type="checkbox"
            checked={config.enableAutoHandoff}
            onChange={(e) => setConfig({ ...config, enableAutoHandoff: e.target.checked })}
            className="w-4 h-4 rounded text-blue-900 border-slate-300 focus:ring-blue-900"
          />
        </div>

        {/* Ngưỡng độ tin cậy AI */}
        <div className="p-3.5 rounded bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">
              Ngưỡng tin cậy vector RAG tối thiểu:
            </span>
            <span className="font-mono font-bold text-blue-900">
              {Math.round(config.confidenceThreshold * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0.4"
            max="0.9"
            step="0.05"
            value={config.confidenceThreshold}
            onChange={(e) => setConfig({ ...config, confidenceThreshold: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-slate-200 rounded-lg cursor-pointer accent-blue-900"
          />
          <p className="text-[11px] text-slate-400">
            Nếu trích dẫn tài liệu Đề án tuyển sinh có độ khớp &lt; {Math.round(config.confidenceThreshold * 100)}%, bot sẽ tự động gợi ý thí sinh gặp cán bộ trực tiếp.
          </p>
        </div>

        {/* Nhận diện thông tin liên hệ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 rounded bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-slate-800 block">
                Tự nhận diện Số điện thoại / Email
              </span>
              <span className="text-[11px] text-slate-400">
                Tự động tạo phiếu "Yêu cầu tư vấn" trong trang Quản trị khi thí sinh gõ SĐT vào chat
              </span>
            </div>
            <input
              type="checkbox"
              checked={config.detectPhoneEmail}
              onChange={(e) => setConfig({ ...config, detectPhoneEmail: e.target.checked })}
              className="w-4 h-4 rounded text-blue-900 border-slate-300 focus:ring-blue-900 mt-0.5"
            />
          </div>

          <div className="p-3 rounded bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-slate-800 block">
                Phát hiện từ khóa khẩn cấp
              </span>
              <span className="text-[11px] text-slate-400">
                Chuyển ngay khi thí sinh gõ từ khóa yêu cầu người thật hỗ trợ
              </span>
            </div>
            <input
              type="checkbox"
              checked={config.detectUrgentKeywords}
              onChange={(e) => setConfig({ ...config, detectUrgentKeywords: e.target.checked })}
              className="w-4 h-4 rounded text-blue-900 border-slate-300 focus:ring-blue-900 mt-0.5"
            />
          </div>
        </div>

        {/* Từ khóa kích hoạt */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Danh sách từ khóa kích hoạt (ngăn cách bởi dấu phẩy)
          </label>
          <input
            type="text"
            value={config.urgentKeywords}
            onChange={(e) => setConfig({ ...config, urgentKeywords: e.target.value })}
            className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:border-blue-900 focus:outline-none"
          />
        </div>

        {/* Đội ngũ tiếp nhận */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Đội ngũ phụ trách tiếp nhận chuyển giao
          </label>
          <select
            value={config.assignedTeam}
            onChange={(e) => setConfig({ ...config, assignedTeam: e.target.value as HandoffConfig['assignedTeam'] })}
            className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:border-blue-900 focus:outline-none"
          >
            <option value="admissions_k23">Tổ Cán bộ Tư vấn Tuyển sinh K23</option>
            <option value="hotline_support">Tổ Hotline & Chăm sóc Thí sinh</option>
            <option value="all">Toàn bộ Cán bộ & Quản trị viên</option>
          </select>
        </div>
      </div>
    </div>
  );
};
