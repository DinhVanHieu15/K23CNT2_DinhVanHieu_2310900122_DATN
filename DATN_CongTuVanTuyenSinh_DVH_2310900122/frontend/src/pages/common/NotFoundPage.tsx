import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FileQuestion, 
  Home, 
  Search, 
  GraduationCap, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { UniversityHeader } from '../../components/layout/UniversityHeader';
import { UniversityFooter } from '../../components/layout/UniversityFooter';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <UniversityHeader />

      <main className="flex-1 py-16 lg:py-24 flex items-center justify-center">
        <div className="max-w-xl mx-auto px-4 text-center">
          
          <div className="w-20 h-20 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 flex items-center justify-center mx-auto mb-6 shadow-sm">
            <FileQuestion className="w-10 h-10 text-blue-900" />
          </div>

          <div className="text-6xl sm:text-7xl font-black text-blue-900 tracking-tight leading-none mb-3">
            404
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-3">
            Không tìm thấy trang bạn yêu cầu
          </h1>

          <p className="text-sm text-slate-600 mb-8 max-w-md mx-auto leading-relaxed">
            Đường dẫn có thể đã thay đổi hoặc không tồn tại trên Cổng thông tin Tuyển sinh Trường Đại học DATNDVH. Vui lòng kiểm tra lại địa chỉ hoặc sử dụng các liên kết nhanh dưới đây.
          </p>

          {/* Các nút điều hướng nhanh */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs uppercase shadow-sm transition-colors"
            >
              <Home className="w-4 h-4" /> Về trang chủ tuyển sinh
            </Link>

            <Link
              to="/nganh-hoc"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs uppercase transition-colors"
            >
              <Search className="w-4 h-4" /> Tra cứu ngành học
            </Link>
          </div>

          {/* Gợi ý thêm */}
          <div className="p-4 rounded-lg bg-blue-50/50 border border-blue-100 text-xs text-slate-600 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>Bạn cần hỗ trợ tuyển sinh ngay? Hãy hỏi</span>
            <Link to="/chat" className="text-blue-900 font-bold hover:underline">
              Chatbot AI
            </Link>
          </div>

        </div>
      </main>

      <UniversityFooter />
    </div>
  );
};
export default NotFoundPage;
