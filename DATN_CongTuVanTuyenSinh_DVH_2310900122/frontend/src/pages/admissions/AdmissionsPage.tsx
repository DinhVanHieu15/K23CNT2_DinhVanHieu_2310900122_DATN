import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  GraduationCap, 
  Calendar, 
  FileCheck, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  ArrowRight,
  Layers,
  HelpCircle
} from 'lucide-react';
import { UniversityHeader } from '../../components/layout/UniversityHeader';
import { UniversityFooter } from '../../components/layout/UniversityFooter';
import { apiService } from '../../services/api';
import { AdmissionMethod } from '../../types';

export const AdmissionsPage: React.FC = () => {
  const [methods, setMethods] = useState<AdmissionMethod[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await apiService.getAdmissionMethods();
        setMethods(data || []);
      } catch (err) {
        console.error('Lỗi tải phương thức tuyển sinh:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <UniversityHeader />

      {/* Hero Banner */}
      <section className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 text-center max-w-3xl">
          <div className="inline-block px-3 py-1 rounded-full bg-blue-900/60 border border-blue-700 text-amber-300 text-xs font-bold uppercase mb-3">
            Thông tin Tuyển sinh 2026
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            ĐỀ ÁN TUYỂN SINH ĐẠI HỌC CHÍNH QUY NĂM 2026
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
            Trường Đại học DATNDVH thông báo chỉ tiêu và 4 phương thức xét tuyển đại học chính quy năm 2026 với nhiều chính sách ưu đãi học bổng hấp dẫn.
          </p>
        </div>
      </section>

      <main className="flex-1 py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 space-y-12">
          
          {/* Thông số tổng quan */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
              <div className="text-2xl font-black text-blue-900">DATNDVH</div>
              <div className="text-xs text-slate-500 mt-1">Mã trường</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
              <div className="text-2xl font-black text-emerald-600">2.000</div>
              <div className="text-xs text-slate-500 mt-1">Tổng chỉ tiêu tuyển sinh</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
              <div className="text-2xl font-black text-amber-500">4</div>
              <div className="text-xs text-slate-500 mt-1">Phương thức xét tuyển</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
              <div className="text-2xl font-black text-indigo-600">15+</div>
              <div className="text-xs text-slate-500 mt-1">Ngành đào tạo ứng dụng</div>
            </div>
          </div>

          {/* Chi tiết 4 phương thức xét tuyển */}
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
              <Layers className="w-6 h-6 text-blue-900" /> CHI TIẾT CÁC PHƯƠNG THỨC XÉT TUYỂN
            </h2>

            {loading ? (
              <div className="text-center py-10 text-slate-500">Đang tải phương thức tuyển sinh...</div>
            ) : (
              <div className="space-y-4">
                {methods.map((m) => (
                  <div key={m.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="px-2.5 py-1 rounded-sm bg-blue-900 text-white font-bold text-xs">
                        {m.code}
                      </span>
                      <h3 className="font-extrabold text-base text-slate-900">
                        {m.name}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-1">
                      {m.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Hồ sơ đăng ký xét tuyển */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs space-y-4">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-emerald-600" /> HỒ SƠ ĐĂNG KÝ XÉT TUYỂN
            </h2>
            <div className="text-xs sm:text-sm text-slate-600 space-y-2 leading-relaxed">
              <p>1. Phiếu đăng ký xét tuyển theo mẫu trực tuyến của Đại học DATNDVH.</p>
              <p>2. Bản sao công chứng Học bạ THPT (đối với phương thức xét học bạ).</p>
              <p>3. Bản sao Giấy chứng nhận kết quả thi tốt nghiệp THPT 2026 hoặc phiếu điểm thi ĐGNL.</p>
              <p>4. Bản sao Căn cước công dân (CCCD).</p>
              <p>5. Giấy chứng nhận ưu tiên xét tuyển hoặc chứng chỉ ngoại ngữ (nếu có để xét học bổng).</p>
            </div>
          </div>

          {/* Lịch trình các đợt xét tuyển */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs space-y-4">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-500" /> THỜI HẠN NHẬN HỒ SƠ NĂM 2026
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                <span className="font-bold text-blue-900">Đợt 1 (Xét tuyển sớm):</span>
                <p className="text-slate-600 mt-1">Từ 01/01/2026 đến 30/04/2026 (Ưu tiên học bổng).</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                <span className="font-bold text-blue-900">Đợt 2:</span>
                <p className="text-slate-600 mt-1">Từ 01/05/2026 đến 30/06/2026.</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                <span className="font-bold text-blue-900">Đợt 3 (Theo lịch Bộ GD&ĐT):</span>
                <p className="text-slate-600 mt-1">Theo lịch đăng ký trên cổng thông tin của Bộ.</p>
              </div>
            </div>
          </div>

          {/* CTA Banner */}
          <div className="bg-blue-900 text-white rounded-xl p-8 text-center space-y-4">
            <h3 className="text-xl font-black">NẮM BẮT CƠ HỘI TRÚNG TUYỂN SỚM CÙNG ĐẠI HỌC DATNDVH</h3>
            <p className="text-xs text-slate-300 max-w-lg mx-auto">
              Đăng ký xét tuyển trực tuyến ngay hôm nay để được ưu tiên xét học bổng và giữ chỗ ngành học bạn yêu thích.
            </p>
            <div className="pt-2">
              <Link
                to="/dang-ky-xet-tuyen"
                className="inline-flex items-center gap-2 px-8 py-3 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase shadow-md transition-transform transform hover:scale-105"
              >
                Đăng ký xét tuyển trực tuyến <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

        </div>
      </main>

      <UniversityFooter />
    </div>
  );
};
export default AdmissionsPage;
