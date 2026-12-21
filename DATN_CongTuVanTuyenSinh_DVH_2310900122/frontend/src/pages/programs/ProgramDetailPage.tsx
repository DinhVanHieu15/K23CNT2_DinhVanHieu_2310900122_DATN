import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  GraduationCap, 
  Clock, 
  Award, 
  DollarSign, 
  Briefcase, 
  CheckCircle2, 
  ArrowLeft, 
  Sparkles, 
  ChevronRight,
  BookOpen,
  Calendar,
  Layers
} from 'lucide-react';
import { UniversityHeader } from '../../components/layout/UniversityHeader';
import { UniversityFooter } from '../../components/layout/UniversityFooter';
import { apiService } from '../../services/api';
import { ProgramDetail } from '../../types';

export const ProgramDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [program, setProgram] = useState<ProgramDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function load() {
      if (!slug) return;
      try {
        const data = await apiService.getProgramBySlug(slug);
        setProgram(data);
      } catch (err) {
        console.error('Lỗi tải chi tiết ngành học:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <UniversityHeader />
        <div className="flex-1 py-32 text-center text-slate-500">
          Đang tải thông tin chi tiết ngành học...
        </div>
        <UniversityFooter />
      </div>
    );
  }

  if (error || !program) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <UniversityHeader />
        <div className="flex-1 py-32 text-center max-w-md mx-auto px-4">
          <h2 className="text-xl font-bold text-slate-900 mb-2">Không tìm thấy thông tin ngành học</h2>
          <p className="text-sm text-slate-600 mb-6">Ngành đào tạo bạn tìm kiếm có thể không tồn tại hoặc đã được cập nhật.</p>
          <Link to="/nganh-hoc" className="px-5 py-2.5 bg-blue-900 text-white rounded-md text-xs font-bold uppercase">
            Quay lại danh sách ngành
          </Link>
        </div>
        <UniversityFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <UniversityHeader />

      {/* Breadcrumbs (Tiêu chí #5) */}
      <div className="bg-white border-b border-slate-200 py-3 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex items-center gap-2">
          <Link to="/" className="hover:text-blue-900">Trang chủ</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <Link to="/nganh-hoc" className="hover:text-blue-900">Ngành đào tạo</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-bold text-slate-900">{program.name}</span>
        </div>
      </div>

      {/* Banner ngành học */}
      <section className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-2.5 py-1 rounded-sm bg-amber-400 text-slate-950 text-xs font-black">
                MÃ NGÀNH: {program.code}
              </span>
              <span className="px-2.5 py-1 rounded-sm bg-blue-900/80 border border-blue-700/60 text-cyan-300 text-xs font-semibold">
                Khoa: {program.faculty_name}
              </span>
              <span className="text-xs text-slate-400">
                Hệ đào tạo: {program.degree_level}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
              {program.name}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {program.summary}
            </p>

            <div className="pt-4 flex flex-wrap gap-4">
              <Link
                to={`/dang-ky-xet-tuyen?program=${program.id}`}
                className="px-6 py-3 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wide shadow-lg transition-transform transform hover:-translate-y-0.5"
              >
                Đăng ký xét tuyển ngay
              </Link>
              <Link
                to="/chat"
                className="px-5 py-3 rounded-md bg-blue-900/60 hover:bg-blue-800 border border-blue-700 text-white font-bold text-xs flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-cyan-400" /> Hỏi AI về cơ hội việc làm & học phí
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Nội dung chi tiết */}
      <main className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Cột trái: Thông tin phương thức, điểm chuẩn & nghề nghiệp (8 cols) */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* Card 1: Phương thức xét tuyển & Tổ hợp môn */}
              <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-8">
                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Layers className="w-5 h-5 text-blue-900" /> Phương thức xét tuyển năm 2026
                </h2>

                <div className="space-y-4">
                  {program.admissionMethods && program.admissionMethods.length > 0 ? (
                    program.admissionMethods.map((m, idx) => (
                      <div key={idx} className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <span className="font-bold text-sm text-blue-950">
                            {m.method_code} - {m.method_name}
                          </span>
                          <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full">
                            Chỉ tiêu: {m.quota} SV
                          </span>
                        </div>

                        <div className="text-xs text-slate-600 space-y-1.5">
                          <p>
                            <strong>Tổ hợp môn xét tuyển:</strong>{' '}
                            <span className="font-mono bg-white px-2 py-0.5 rounded-sm border border-slate-200 text-blue-900 font-bold">
                              {m.subject_combinations}
                            </span>
                          </p>
                          {m.benchmark_score && (
                            <p>
                              <strong>Điểm chuẩn sàn tham khảo:</strong>{' '}
                              <span className="text-rose-600 font-bold">{m.benchmark_score} điểm</span>
                            </p>
                          )}
                          {m.admission_criteria && (
                            <p className="text-slate-500 italic">Tiêu chí: {m.admission_criteria}</p>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-slate-500">Đang cập nhật chỉ tiêu tuyển sinh cụ thể.</div>
                  )}
                </div>
              </div>

              {/* Card 2: Cơ hội việc làm sau tốt nghiệp */}
              <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-8">
                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Briefcase className="w-5 h-5 text-emerald-600" /> Cơ hội việc làm sau khi ra trường
                </h2>

                <p className="text-sm text-slate-700 leading-relaxed mb-4">
                  {program.career_opportunities || 'Trường cam kết hỗ trợ 100% sinh viên tìm kiếm cơ hội thực tập và việc làm tại các doanh nghiệp đối tác hàng đầu trong và ngoài nước.'}
                </p>

                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-xs text-emerald-950 space-y-2">
                  <div className="font-bold text-emerald-900 flex items-center gap-1.5 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Cam kết chất lượng đào tạo Đại học DATNDVH:
                  </div>
                  <p>• 100% sinh viên được đào tạo kỹ năng thực chiến cùng chuyên gia doanh nghiệp.</p>
                  <p>• Cơ hội thực tập hưởng lương từ năm thứ 3 tại các tập đoàn công nghệ & dịch vụ.</p>
                  <p>• Cam kết giới thiệu việc làm đúng chuyên ngành sau khi tốt nghiệp.</p>
                </div>
              </div>

            </div>

            {/* Cột phải: Học phí & Đăng ký nhanh (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Card Học phí */}
              <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-amber-500" /> Biểu phí học phí 2026
                </h3>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-center mb-4">
                  <div className="text-xs text-slate-500 mb-1">Học phí dự kiến / học kỳ:</div>
                  <div className="text-2xl font-black text-blue-900">
                    {program.tuition
                      ? Number(program.tuition.tuition_per_semester).toLocaleString('vi-VN') + ' VNĐ'
                      : '16.500.000 VNĐ'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    (Mỗi năm gồm 2 - 3 học kỳ)
                  </div>
                </div>

                <div className="text-xs text-slate-600 space-y-2 border-t border-slate-100 pt-3">
                  <p>• <strong>Thời gian đào tạo:</strong> {program.duration_years}</p>
                  <p>• <strong>Cam kết học phí:</strong> Minh bạch toàn khóa, không phát sinh phụ phí ẩn.</p>
                </div>

                <div className="mt-5">
                  <Link
                    to={`/dang-ky-xet-tuyen?program=${program.id}`}
                    className="w-full inline-block text-center py-2.5 rounded-md bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs uppercase transition-colors shadow-xs"
                  >
                    Đăng ký ngành này ngay
                  </Link>
                </div>
              </div>

              {/* Card Hotline tư vấn */}
              <div className="bg-blue-900 text-white rounded-xl p-6 text-center space-y-3">
                <div className="w-10 h-10 rounded-full bg-blue-800 flex items-center justify-center mx-auto text-amber-400">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-base">Cần tư vấn thêm về ngành?</h4>
                <p className="text-xs text-slate-300">
                  Ban Tuyển sinh Đại học DATNDVH sẵn sàng hỗ trợ bạn qua Hotline hoặc Chatbot AI.
                </p>
                <div className="pt-2">
                  <a
                    href="tel:0359417365"
                    className="inline-block px-4 py-2 rounded-md bg-amber-400 text-slate-950 font-black text-xs uppercase"
                  >
                    Gọi Hotline: 0359417365
                  </a>
                </div>
              </div>

            </div>

          </div>
        </div>
      </main>

      <UniversityFooter />
    </div>
  );
};
export default ProgramDetailPage;
