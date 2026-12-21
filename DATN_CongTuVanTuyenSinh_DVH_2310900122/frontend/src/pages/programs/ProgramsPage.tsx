import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  Search, 
  GraduationCap, 
  BookOpen, 
  ChevronRight, 
  CheckCircle2, 
  Filter,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { UniversityHeader } from '../../components/layout/UniversityHeader';
import { UniversityFooter } from '../../components/layout/UniversityFooter';
import { apiService } from '../../services/api';
import { Program, Faculty } from '../../types';

export const ProgramsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [selectedFaculty, setSelectedFaculty] = useState<number | null>(
    searchParams.get('facultyId') ? Number(searchParams.get('facultyId')) : null
  );
  const [searchKeyword, setSearchKeyword] = useState<string>(
    searchParams.get('keyword') || searchParams.get('search') || ''
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const kw = searchParams.get('keyword') || searchParams.get('search');
    if (kw !== null) setSearchKeyword(kw);
    const fid = searchParams.get('facultyId');
    if (fid !== null) setSelectedFaculty(Number(fid) || null);
  }, [searchParams]);

  useEffect(() => {
    async function load() {
      try {
        const [progData, facData] = await Promise.all([
          apiService.getPrograms(),
          apiService.getFaculties()
        ]);
        setPrograms(progData || []);
        setFaculties(facData || []);
      } catch (e) {
        console.error('Lỗi tải ngành học:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = programs.filter(p => {
    const kw = searchKeyword.toLowerCase().trim();
    const matchKeyword = !kw ||
      (p.name || '').toLowerCase().includes(kw) ||
      (p.code || '').toLowerCase().includes(kw) ||
      (p.faculty_name || '').toLowerCase().includes(kw) ||
      (p.faculty_code || '').toLowerCase().includes(kw) ||
      (p.subject_combinations || '').toLowerCase().includes(kw) ||
      (p.summary || '').toLowerCase().includes(kw);
    const matchFaculty = selectedFaculty ? p.faculty_id === selectedFaculty : true;
    return matchKeyword && matchFaculty;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <UniversityHeader />

      <main className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          
          {/* Header page */}
          <div className="mb-10 text-center max-w-3xl mx-auto">
            <div className="inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-xs font-bold uppercase tracking-wider mb-2">
              Tuyển sinh Đại học Chính quy 2026
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              DANH MỤC CÁC NGÀNH ĐÀO TẠO ĐẠI HỌC DATNDVH
            </h1>
            <p className="text-sm text-slate-600 mt-2">
              Chương trình đào tạo thực chiến, tiên phong công nghệ, chú trọng chuẩn đầu ra và liên kết chặt chẽ với các doanh nghiệp đầu ngành.
            </p>
          </div>

          {/* Bộ lọc và Tìm kiếm */}
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              
              {/* Ô tìm kiếm */}
              <div className="md:col-span-7 relative">
                <input
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="Tìm kiếm theo tên ngành, mã ngành (ví dụ: CNTT, 7480201)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-md border border-slate-300 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-900"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              </div>

              {/* Lọc theo khoa */}
              <div className="md:col-span-5">
                <select
                  value={selectedFaculty || ''}
                  onChange={(e) => setSelectedFaculty(e.target.value ? Number(e.target.value) : null)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-900 bg-white"
                >
                  <option value="">Tất cả các khoa đào tạo</option>
                  {faculties.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            {/* Quick tags */}
            <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-100 text-xs text-slate-500">
              <span className="font-bold text-slate-700">Ngành nổi bật:</span>
              {['Công nghệ thông tin', 'Thiết kế đồ họa', 'Quản trị kinh doanh', 'Marketing số', 'Ngôn ngữ Hàn Quốc'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSearchKeyword(tag)}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-blue-900 transition-colors"
                >
                  {tag}
                </button>
              ))}
              {(searchKeyword || selectedFaculty) && (
                <button
                  type="button"
                  onClick={() => { setSearchKeyword(''); setSelectedFaculty(null); }}
                  className="ml-auto text-rose-600 hover:underline font-semibold"
                >
                  Xóa bộ lọc
                </button>
              )}
            </div>
          </div>

          {/* Danh sách ngành */}
          {loading ? (
            <div className="py-20 text-center text-slate-500">Đang tải danh sách ngành đào tạo...</div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-xl border border-slate-200 p-8">
              <p className="text-slate-600 text-sm">Không tìm thấy ngành đào tạo phù hợp.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((prog) => (
                <div
                  key={prog.id}
                  className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between hover:shadow-xl transition-all transform hover:-translate-y-1"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                      <span className="font-mono bg-blue-50 text-blue-900 font-bold px-2 py-0.5 rounded-sm">
                        Mã: {prog.code}
                      </span>
                      <span>{prog.duration_years}</span>
                    </div>

                    <h3 className="font-extrabold text-lg text-slate-900 mb-1 hover:text-blue-900 transition-colors">
                      <Link to={`/nganh-hoc/${prog.slug}`}>{prog.name}</Link>
                    </h3>

                    <div className="text-xs font-semibold text-slate-500 mb-3">
                      Khoa: {prog.faculty_name}
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-3 mb-6 leading-relaxed">
                      {prog.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      to={`/dang-ky-xet-tuyen?program=${prog.id}`}
                      className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-sm hover:bg-emerald-100 transition-colors"
                    >
                      Đăng ký xét tuyển
                    </Link>

                    <Link
                      to={`/nganh-hoc/${prog.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-900 hover:text-blue-700"
                    >
                      Xem chi tiết <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </main>

      <UniversityFooter />
    </div>
  );
};
export default ProgramsPage;
