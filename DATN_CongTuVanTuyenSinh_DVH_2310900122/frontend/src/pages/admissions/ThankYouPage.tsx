import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  CheckCircle2, 
  ArrowRight, 
  Phone, 
  Home, 
  Sparkles, 
  FileText,
  Calendar
} from 'lucide-react';
import { UniversityHeader } from '../../components/layout/UniversityHeader';
import { UniversityFooter } from '../../components/layout/UniversityFooter';

export const ThankYouPage: React.FC = () => {
  const [data, setData] = useState<{
    candidateName?: string;
    candidatePhone?: string;
    programName?: string;
    requestId?: string | number;
  }>({});

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('lastConsultation');
      if (raw) {
        setData(JSON.parse(raw));
      }
    } catch {
      // Bỏ qua lỗi parse
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <UniversityHeader />

      <main className="flex-1 py-16 flex items-center justify-center">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 w-full">
          
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-8 sm:p-12 text-center">
            
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="inline-block px-3 py-1 rounded-full bg-blue-50 text-blue-900 text-xs font-bold uppercase tracking-wider mb-2">
              Hồ sơ đăng ký đã được ghi nhận
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-3">
              CẢM ƠN BẠN ĐÃ ĐĂNG KÝ XÉT TUYỂN!
            </h1>

            <p className="text-sm text-slate-600 mb-8 leading-relaxed max-w-lg mx-auto">
              Hệ thống tuyển sinh của <strong>Trường Đại học DATNDVH</strong> đã tiếp nhận hồ sơ thành công. Cán bộ tư vấn sẽ liên hệ với bạn trong vòng <strong>24 giờ làm việc</strong> qua số điện thoại đã cung cấp.
            </p>

            {/* Chi tiết phiếu tiếp nhận */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 text-left text-xs space-y-2.5 mb-8">
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Mã tiếp nhận hồ sơ:</span>
                <strong className="text-blue-900 font-mono">#{data.requestId || 'DATN-2026-001'}</strong>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Họ và tên thí sinh:</span>
                <strong className="text-slate-900">{data.candidateName || 'Thí sinh'}</strong>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Số điện thoại liên hệ:</span>
                <strong className="text-slate-900">{data.candidatePhone || 'Đã ghi nhận'}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Ngành đăng ký quan tâm:</span>
                <strong className="text-emerald-700 font-semibold">{data.programName || 'Công nghệ thông tin'}</strong>
              </div>
            </div>

            {/* Hướng dẫn các bước tiếp theo */}
            <div className="text-left text-xs text-slate-600 space-y-2 mb-8 bg-amber-50/60 border border-amber-200/80 rounded-lg p-4">
              <div className="font-bold text-amber-900 flex items-center gap-1.5 mb-1 text-sm">
                <Calendar className="w-4 h-4 text-amber-700" /> Các bước tiếp theo dành cho bạn:
              </div>
              <p>1. Chuẩn bị ảnh chụp hoặc bản sao học bạ THPT để gửi cho cán bộ tư vấn.</p>
              <p>2. Chú ý điện thoại để nhận cuộc gọi hướng dẫn xét duyệt học bổng từ số <strong>0359417365</strong>.</p>
              <p>3. Bạn có thể sử dụng Chatbot AI ở góc màn hình để tra cứu ngay các môn học hoặc biểu phí chi tiết.</p>
            </div>

            {/* Nút điều hướng */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-blue-900 text-white font-bold text-xs uppercase hover:bg-blue-800 transition-colors"
              >
                <Home className="w-4 h-4" /> Về trang chủ
              </Link>
              <Link
                to="/chat"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors"
              >
                <Sparkles className="w-4 h-4 text-indigo-600" /> Hỏi Chatbot Tuyển sinh AI
              </Link>
            </div>

          </div>

        </div>
      </main>

      <UniversityFooter />
    </div>
  );
};
export default ThankYouPage;
