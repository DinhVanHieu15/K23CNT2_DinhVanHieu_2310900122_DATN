import React from 'react';
import { Link } from 'react-router-dom';
import { 
  GraduationCap, 
  Award, 
  MapPin, 
  Users, 
  CheckCircle2, 
  Building2, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { UniversityHeader } from '../../components/layout/UniversityHeader';
import { UniversityFooter } from '../../components/layout/UniversityFooter';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <UniversityHeader />

      {/* Hero Header */}
      <section className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 text-center max-w-3xl">
          <div className="inline-block px-3 py-1 rounded-full bg-blue-900/60 border border-blue-700 text-amber-300 text-xs font-bold uppercase mb-3">
            Giới thiệu chung
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            TRƯỜNG ĐẠI HỌC DATNDVH
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
            Ngôi trường đại học ứng dụng tiên phong đào tạo thế hệ công dân số, kết hợp giữa tri thức hàn lâm và kỹ năng thực chiến cùng Trí tuệ Nhân tạo.
          </p>
        </div>
      </section>

      <main className="flex-1 py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 space-y-12">
          
          {/* Sứ mệnh & Tầm nhìn */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <span className="text-xs font-bold text-blue-900 uppercase tracking-widest">
                Định vị phát triển
              </span>
              <h2 className="text-2xl font-black text-slate-900">
                SỨ MỆNH & TẦM NHÌN
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Trường Đại học DATNDVH đặt sứ mệnh đào tạo nguồn nhân lực chất lượng cao trong các lĩnh vực Công nghệ thông tin, Thiết kế số, Quản trị kinh doanh và Ngôn ngữ quốc tế, đáp ứng đòi hỏi khắt khe của cuộc cách mạng công nghiệp 4.0.
              </p>
              <div className="space-y-2 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Chương trình chuẩn quốc tế, gắn liền 100% với thực tế doanh nghiệp.</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Ứng dụng AI thông minh vào giảng dạy, học tập và tư vấn sinh viên.</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Môi trường học tập năng động, rèn luyện tư duy phản biện và khởi nghiệp.</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-xs space-y-4">
              <h3 className="font-bold text-base text-slate-900 border-b border-slate-100 pb-2">
                Thông tin nhận diện nhà trường
              </h3>
              <div className="text-xs space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-500">Tên tiếng Việt:</span>
                  <strong className="text-slate-900">Trường Đại học DATNDVH</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Mã trường:</span>
                  <strong className="text-blue-900 font-mono">DATNDVH</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Trụ sở đào tạo:</span>
                  <strong className="text-slate-900">Thủ đô Hà Nội, Việt Nam</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Hệ thống tuyển sinh AI:</span>
                  <strong className="text-emerald-700">UniAd AI Platform</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Cơ sở vật chất */}
          <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-xs">
            <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-900" /> CƠ SỞ VẬT CHẤT & MÔI TRƯỜNG HỌC TẬP
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-slate-600">
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">Hệ thống Lab máy tính</h4>
                <p className="leading-relaxed">
                  Phòng máy tính cấu hình cao chuyên dụng cho AI, Lập trình phần mềm và Đồ họa 3D, đường truyền mạng cáp quang tốc độ cao.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">Thư viện số thông minh</h4>
                <p className="leading-relaxed">
                  Kho học liệu điện tử phong phú với hàng nghìn đầu sách chuyên ngành, bài giảng trực tuyến và không gian tự học sáng tạo.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">Ký túc xá tiện nghi</h4>
                <p className="leading-relaxed">
                  Ký túc xá khép kín, đầy đủ điều hòa, bình nóng lạnh, wifi và an ninh 24/7, ưu tiên 100% tân sinh viên xa nhà.
                </p>
              </div>
            </div>
          </div>

          {/* Đội ngũ & Hội đồng tuyển sinh (Tiêu chí #20) */}
          <div className="bg-slate-100 rounded-xl p-8 text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-900 uppercase tracking-widest">
              <Users className="w-4 h-4" /> Hội đồng tư vấn tuyển sinh
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              BAN TƯ VẤN TUYỂN SINH ĐẠI HỌC DATNDVH
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
              Đội ngũ thầy cô và chuyên viên tuyển sinh tận tâm, luôn đồng hành cùng thí sinh từ lúc chọn ngành đến khi nhập học thành công.
            </p>
            <div className="pt-2">
              <Link
                to="/dang-ky-xet-tuyen"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-blue-900 text-white font-bold text-xs uppercase hover:bg-blue-800 transition-colors"
              >
                Gặp gỡ ban tư vấn <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

        </div>
      </main>

      <UniversityFooter />
    </div>
  );
};
export default AboutPage;
