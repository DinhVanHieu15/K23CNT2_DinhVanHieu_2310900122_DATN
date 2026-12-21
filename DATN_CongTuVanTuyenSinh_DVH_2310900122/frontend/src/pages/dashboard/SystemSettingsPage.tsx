import React, { useEffect, useState } from 'react';
import { 
  Settings, 
  Save, 
  RefreshCw, 
  Check, 
  AlertCircle, 
  Server, 
  ShieldCheck, 
  Bot, 
  Mail, 
  Phone, 
  Calendar,
  Lock
} from 'lucide-react';
import { apiService } from '../../services/api';

export const SystemSettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<Record<string, string>>({
    admissions_year: '2026',
    admissions_hotline: '0359417365',
    admissions_email: 'hieudinhvan464@gmail.com',
    chatbot_rag_enabled: 'true',
    chatbot_model_name: 'Gemini 2.5 Flash + Vector RAG',
    auto_assign_counselor: 'true',
    maintenance_mode: 'false'
  });

  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await apiService.getAdminSettings();
      if (res && res.settingsMap) {
        setSettings((prev) => ({
          ...prev,
          ...res.settingsMap
        }));
      }
    } catch (error) {
      console.error('Lỗi khi tải cấu hình hệ thống:', error);
      showToast('Không thể kết nối đến bảng system_settings trong MySQL!', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleUpdate = async (key: string, value: string) => {
    setSavingKey(key);
    try {
      await apiService.updateAdminSetting(key, value);
      setSettings((prev) => ({ ...prev, [key]: value }));
      showToast(`Đã lưu cấu hình "${key}" thành công!`);
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Có lỗi xảy ra khi lưu cấu hình!', 'error');
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto">
      {/* Toast Alert */}
      {toastMsg && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-2.5 rounded-md text-xs font-semibold shadow-md flex items-center gap-2 border ${
            toastMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
              : 'bg-rose-50 text-rose-800 border-rose-300'
          }`}
        >
          {toastMsg.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{toastMsg.text}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#102f4d] dark:text-slate-100 flex items-center gap-2">
            <Settings className="w-6 h-6 text-indigo-600" />
            <span>Phân Quyền & Cài Đặt Hệ Thống Tuyển Sinh</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Quản lý các tham số vận hành, cổng Chatbot AI RAG, thông tin liên hệ và chế độ kiểm toán.
          </p>
        </div>

        <button
          onClick={loadSettings}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-50 transition shadow-xs self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Đồng bộ từ CSDL</span>
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-500 text-xs">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Đang truy xuất cấu hình hệ thống...
        </div>
      ) : (
        <div className="space-y-5">
          {/* Group 1: Tuyển sinh chung */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-5 shadow-xs space-y-4">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-sm font-bold text-[#102f4d] dark:text-slate-100 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-600" />
                <span>Thông Số Niên Khóa & Liên Hệ Tiếp Nhận</span>
              </h2>
              <p className="text-[11px] text-slate-500">Các thông số này sẽ tự động xuất hiện trên Cổng tuyển sinh công khai</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Năm tuyển sinh áp dụng (Admission Year)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={settings.admissions_year || '2026'}
                    onChange={(e) => setSettings({ ...settings, admissions_year: e.target.value })}
                    className="flex-1 px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 font-bold"
                  />
                  <button
                    onClick={() => handleUpdate('admissions_year', settings.admissions_year)}
                    disabled={savingKey === 'admissions_year'}
                    className="px-3 py-1.5 bg-[#102f4d] text-white rounded-md hover:bg-slate-800 font-semibold"
                  >
                    {savingKey === 'admissions_year' ? 'Lưu...' : 'Lưu'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Hotline Tuyển sinh chính thức
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={settings.admissions_hotline || '0359417365'}
                    onChange={(e) => setSettings({ ...settings, admissions_hotline: e.target.value })}
                    className="flex-1 px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 font-mono"
                  />
                  <button
                    onClick={() => handleUpdate('admissions_hotline', settings.admissions_hotline)}
                    disabled={savingKey === 'admissions_hotline'}
                    className="px-3 py-1.5 bg-[#102f4d] text-white rounded-md hover:bg-slate-800 font-semibold"
                  >
                    {savingKey === 'admissions_hotline' ? 'Lưu...' : 'Lưu'}
                  </button>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Email Ban Tư Vấn Tuyển Sinh
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="email"
                    value={settings.admissions_email || 'hieudinhvan464@gmail.com'}
                    onChange={(e) => setSettings({ ...settings, admissions_email: e.target.value })}
                    className="flex-1 px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 font-mono"
                  />
                  <button
                    onClick={() => handleUpdate('admissions_email', settings.admissions_email)}
                    disabled={savingKey === 'admissions_email'}
                    className="px-3 py-1.5 bg-[#102f4d] text-white rounded-md hover:bg-slate-800 font-semibold"
                  >
                    {savingKey === 'admissions_email' ? 'Lưu...' : 'Lưu'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Group 2: Chatbot AI & RAG Pipeline */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-5 shadow-xs space-y-4">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-sm font-bold text-[#102f4d] dark:text-slate-100 flex items-center gap-2">
                <Bot className="w-4 h-4 text-indigo-600" />
                <span>Cấu Hình Chatbot AI & Kiến Trúc RAG</span>
              </h2>
              <p className="text-[11px] text-slate-500">Thiết lập mô hình ngôn ngữ lớn (LLM), vector database và trích xuất ngữ cảnh</p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-md bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">Kích hoạt Chatbot AI Tư Vấn Tuyển Sinh</p>
                  <p className="text-[11px] text-slate-400">Cho phép thí sinh tương tác trực tiếp với mô hình hỏi đáp đề án</p>
                </div>
                <button
                  onClick={() => {
                    const nextVal = settings.chatbot_rag_enabled === 'true' ? 'false' : 'true';
                    handleUpdate('chatbot_rag_enabled', nextVal);
                  }}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                    settings.chatbot_rag_enabled === 'true'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-300 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                  }`}
                >
                  {settings.chatbot_rag_enabled === 'true' ? 'ĐANG BẬT' : 'ĐANG TẮT'}
                </button>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Mô hình LLM & Vector Store chỉ mục
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={settings.chatbot_model_name || 'Gemini 2.5 Flash + Vector RAG'}
                    onChange={(e) => setSettings({ ...settings, chatbot_model_name: e.target.value })}
                    className="flex-1 px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 font-mono"
                  />
                  <button
                    onClick={() => handleUpdate('chatbot_model_name', settings.chatbot_model_name)}
                    disabled={savingKey === 'chatbot_model_name'}
                    className="px-3 py-1.5 bg-[#102f4d] text-white rounded-md hover:bg-slate-800 font-semibold"
                  >
                    {savingKey === 'chatbot_model_name' ? 'Lưu...' : 'Lưu'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Group 3: An ninh & Phân quyền */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-5 shadow-xs space-y-4">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-sm font-bold text-[#102f4d] dark:text-slate-100 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Bảo Mật & Phân Phối Tiếp Nhận Hồ Sơ</span>
              </h2>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-md bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">Tự động phân công chuyên viên tư vấn (Auto Assignment)</p>
                  <p className="text-[11px] text-slate-400">Tự động gắn cán bộ tuyển sinh phụ trách khi có yêu cầu đăng ký mới</p>
                </div>
                <button
                  onClick={() => {
                    const nextVal = settings.auto_assign_counselor === 'true' ? 'false' : 'true';
                    handleUpdate('auto_assign_counselor', nextVal);
                  }}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                    settings.auto_assign_counselor === 'true'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-300 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                  }`}
                >
                  {settings.auto_assign_counselor === 'true' ? 'BẬT' : 'TẮT'}
                </button>
              </div>

              <div className="flex items-center justify-between p-3 rounded-md bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60">
                <div>
                  <p className="font-semibold text-rose-800 dark:text-rose-300">Chế độ bảo trì hệ thống (Maintenance Mode)</p>
                  <p className="text-[11px] text-rose-600 dark:text-rose-400">Tạm dừng dịch vụ công khai bên ngoài, chỉ cho phép Quản trị viên đăng nhập</p>
                </div>
                <button
                  onClick={() => {
                    const nextVal = settings.maintenance_mode === 'true' ? 'false' : 'true';
                    handleUpdate('maintenance_mode', nextVal);
                  }}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                    settings.maintenance_mode === 'true'
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-300 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                  }`}
                >
                  {settings.maintenance_mode === 'true' ? 'ĐANG BẬT' : 'TẮT'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
