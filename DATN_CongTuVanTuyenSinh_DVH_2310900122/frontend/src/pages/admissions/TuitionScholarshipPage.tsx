import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  DollarSign, 
  Award, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight,
  HelpCircle
} from 'lucide-react';
import { UniversityHeader } from '../../components/layout/UniversityHeader';
import { UniversityFooter } from '../../components/layout/UniversityFooter';
import { apiService } from '../../services/api';
import { Scholarship, Program } from '../../types';

export const TuitionScholarshipPage: React.FC = () => {
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [schData, progData] = await Promise.all([
          apiService.getScholarships(),
          apiService.getPrograms()
        ]);
        setScholarships(schData || []);
        setPrograms(progData || []);
      } catch (err) {
        console.error('Lỗi tải học phí & học bổng:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <UniversityHeader />

      {/* Hero */}
      <section className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 text-center max-w-3xl">
          <div className="inline-block px-3 py-1 rounded-full bg-blue-900/60 border border-blue-700 text-amber-300 text-xs font-bold uppercase mb-3">
            Tài chính & Học bổng
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            BIỂU PHÍ HỌC PHÍ & QUỸ HỌC BỔNG NĂM 2026
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
            Chính sách học phí minh bạch, ổn định toàn khóa học và hàng trăm suất học bổng Khát vọng DATNDVH tiếp bước tương lai cho tân sinh viên.
          </p>
        </div>
      </section>

      <main className="flex-1 py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 space-y-12">
          
          {/* Chính sách học bổng */}
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Award className="w-6 h-6 text-amber-500" />
              <h2 className="text-2xl font-black text-slate-900">
                QUỸ HỌC BỔNG KHÁT VỌNG DATNDVH 2026
              </h2>
            </div>

            {loading ? (
              <div className="text-center py-8 text-slate-500 text-sm">Đang tải dữ liệu học bổng...</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {scholarships.map((s) => (
                  <div key={s.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-3xl font-black text-amber-500">{s.percentage}</span>
                        <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                          {s.total_slots} suất
                        </span>
                      </div>
                      <h3 className="font-extrabold text-base text-slate-900 mb-2">
                        {s.title}
                      </h3>
                      <div className="text-xs text-slate-600 space-y-2 leading-relaxed">
                        <p><strong>Điều kiện:</strong> {s.conditions}</p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 mt-4">
                      <Link
                        to="/dang-ky-xet-tuyen"
                        className="w-full text-center block py-2 rounded-md bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs uppercase"
                      >
                        Nộp hồ sơ xét học bổng
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Biểu phí học phí theo ngành */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center gap-2">
              <DollarSign className="w-6 h-6 text-blue-900" />
              <h2 className="text-2xl font-black text-slate-900">
                BIỂU PHÍ HỌC PHÍ THAM KHẢO NĂM HỌC 2026 - 2027
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 uppercase font-bold border-b border-slate-200">
                    <th className="py-3 px-4">Mã ngành</th>
                    <th className="py-3 px-4">Tên ngành đào tạo</th>
                    <th className="py-3 px-4">Học phí dự kiến / học kỳ</th>
                    <th className="py-3 px-4">Thời gian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {programs.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-900">{p.code}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900">{p.name}</td>
                      <td className="py-3.5 px-4 font-bold text-emerald-700">
                        {p.code === '7480201' ? '16.500.000 VNĐ' : p.code === '7210403' ? '16.000.000 VNĐ' : '14.500.000 VNĐ'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">{p.duration_years}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cam kết tài chính */}
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 text-xs text-blue-950 space-y-2">
              <div className="font-bold flex items-center gap-1.5 text-sm text-blue-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> Cam kết tài chính từ Trường Đại học DATNDVH:
              </div>
              <p>• Học phí minh bạch, công khai trước mỗi khóa học và không tăng quá 10%/năm theo quy định của Nhà nước.</p>
              <p>• Không phát sinh phụ phí cơ sở vật chất, thực hành máy tính hay thư viện trong quá trình học.</p>
              <p>• Hỗ trợ sinh viên vay vốn tín dụng học tập lãi suất ưu đãi từ Ngân hàng Chính sách xã hội.</p>
            </div>
          </div>

          {/* CTA */}
          <div className="bg-blue-900 text-white rounded-xl p-8 text-center space-y-3">
            <h3 className="text-xl font-black">CẦN TÍNH TOÁN LỘ TRÌNH TÀI CHÍNH & HỌC BỔNG?</h3>
            <p className="text-xs text-slate-300 max-w-lg mx-auto">
              Nhận tư vấn trực tiếp từ Cán bộ tuyển sinh về mức học bổng bạn có thể đạt được dựa trên điểm số hiện có.
            </p>
            <div className="pt-2">
              <Link
                to="/dang-ky-xet-tuyen"
                className="inline-flex items-center gap-2 px-8 py-3 rounded-md bg-amber-400 text-slate-950 font-black text-xs uppercase"
              >
                Nhận tư vấn học bổng ngay <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

        </div>
      </main>

      <UniversityFooter />
    </div>
  );
};
export default TuitionScholarshipPage;
