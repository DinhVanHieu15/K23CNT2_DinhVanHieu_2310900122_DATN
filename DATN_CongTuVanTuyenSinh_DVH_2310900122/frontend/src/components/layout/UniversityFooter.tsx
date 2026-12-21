import React from 'react';
import { Link } from 'react-router-dom';
import { 
  GraduationCap, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  ShieldCheck, 
  Sparkles,
  ExternalLink
} from 'lucide-react';

export const UniversityFooter: React.FC = () => {
  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          
          {/* Cột 1: Thông tin trường */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-900 text-white flex items-center justify-center font-bold text-lg shadow-md">
                <GraduationCap className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <div className="font-extrabold text-white text-lg tracking-tight">
                  ĐẠI HỌC DATNDVH
                </div>
                <div className="text-[11px] font-semibold text-slate-400 tracking-wider">
                  MÃ TRƯỜNG: <span className="text-amber-400 font-bold">DATNDVH</span>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Trường Đại học DATNDVH là cơ sở đào tạo đại học ứng dụng đa ngành, tiên phong tích hợp Trí tuệ Nhân tạo (AI) trong quản trị tuyển sinh và giảng dạy, cam kết 100% cơ hội thực tập và việc làm cho sinh viên.
            </p>

            <div className="space-y-2 pt-2 text-xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span>Trụ sở chính: Thủ đô Hà Nội, Việt Nam</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Hotline: <strong className="text-white">0359417365</strong></span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Email: <strong className="text-white">hieudinhvan464@gmail.com</strong></span>
              </div>
            </div>
          </div>

          {/* Cột 2: Tuyển sinh 2026 */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wide uppercase mb-4 flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-blue-600 rounded-xs"></span> Tuyển sinh 2026
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/tuyen-sinh" className="hover:text-white transition-colors flex items-center gap-1.5">
                  • 4 Phương thức xét tuyển chính quy
                </Link>
              </li>
              <li>
                <Link to="/nganh-hoc" className="hover:text-white transition-colors flex items-center gap-1.5">
                  • Tra cứu 15 ngành đào tạo trọng điểm
                </Link>
              </li>
              <li>
                <Link to="/hoc-phi-hoc-bong" className="hover:text-white transition-colors flex items-center gap-1.5">
                  • Biểu phí học phí & lộ trình tài chính
                </Link>
              </li>
              <li>
                <Link to="/hoc-phi-hoc-bong" className="hover:text-white transition-colors flex items-center gap-1.5">
                  • Quỹ học bổng Khát vọng DATNDVH
                </Link>
              </li>
              <li>
                <Link to="/dang-ky-xet-tuyen" className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1.5">
                  • Nộp hồ sơ đăng ký xét tuyển online
                </Link>
              </li>
            </ul>
          </div>

          {/* Cột 3: Khoa đào tạo trọng điểm */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wide uppercase mb-4 flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-indigo-600 rounded-xs"></span> Khoa đào tạo
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/nganh-hoc/cong-nghe-thong-tin" className="hover:text-white transition-colors">
                  Khoa Công nghệ Thông tin & Trí tuệ Nhân tạo
                </Link>
              </li>
              <li>
                <Link to="/nganh-hoc/thiet-ke-do-hoa" className="hover:text-white transition-colors">
                  Khoa Thiết kế & Nghệ thuật Số
                </Link>
              </li>
              <li>
                <Link to="/nganh-hoc/quan-tri-kinh-doanh" className="hover:text-white transition-colors">
                  Khoa Kinh tế & Quản trị Kinh doanh
                </Link>
              </li>
              <li>
                <Link to="/nganh-hoc/marketing-so" className="hover:text-white transition-colors">
                  Khoa Marketing & Truyền thông Đa phương tiện
                </Link>
              </li>
              <li>
                <Link to="/nganh-hoc/ngon-ngu-han-quoc" className="hover:text-white transition-colors">
                  Khoa Ngôn ngữ & Văn hóa Quốc tế
                </Link>
              </li>
            </ul>
          </div>

          {/* Cột 4: Trợ lý Tuyển sinh AI & Liên kết */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wide uppercase mb-4 flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-amber-500 rounded-xs"></span> UniAd AI Assistant
            </h4>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-3.5 text-xs space-y-2.5">
              <div className="flex items-center gap-2 text-indigo-400 font-semibold">
                <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                Chatbot RAG thông minh
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Đặt câu hỏi cho AI để được tra cứu điểm chuẩn, học phí và điều kiện xét tuyển có trích dẫn văn bản chính thức 24/7.
              </p>
              <Link
                to="/chat"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-blue-900 hover:bg-blue-800 px-3 py-1.5 rounded-md transition-all shadow-xs"
              >
                Hỏi Chatbot ngay <ChevronRightIcon />
              </Link>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
              <Link to="/faq" className="hover:text-white transition-colors">
                Hỏi đáp (FAQ)
              </Link>
              <span>•</span>
              <Link to="/lien-he" className="hover:text-white transition-colors">
                Liên hệ
              </Link>
              <span>•</span>
              <Link to="/chinh-sach-bao-mat" className="hover:text-white transition-colors flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Chính sách bảo mật
              </Link>
              <span>•</span>
              <Link to="/dieu-khoan-su-dung" className="hover:text-white transition-colors">
                Điều khoản
              </Link>
            </div>
          </div>
        </div>

        {/* Bản quyền và thông tin đồ án tốt nghiệp */}
        <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <div>
            © 2026 Trường Đại học DATNDVH • Dự án UniAd AI. Mọi quyền được bảo lưu.
          </div>
          <div className="text-slate-400 font-mono text-[11px] flex items-center gap-2">
            <span>Đồ án tốt nghiệp CNTT: <strong>Đinh Văn Hiếu (2310900122)</strong></span>
            <span className="text-slate-700">•</span>
            <span>Lớp: <strong>K23CNT2</strong></span>
          </div>
        </div>
      </div>
    </footer>
  );
};

const ChevronRightIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
);
