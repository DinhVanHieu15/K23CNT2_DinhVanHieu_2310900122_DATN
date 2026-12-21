import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  GraduationCap, 
  Sparkles, 
  BookOpen, 
  Award, 
  CheckCircle2, 
  ArrowRight, 
  Search, 
  PhoneCall, 
  HelpCircle, 
  ShieldCheck, 
  Calendar, 
  ChevronRight,
  TrendingUp,
  Users
} from 'lucide-react';
import { UniversityHeader } from '../../components/layout/UniversityHeader';
import { UniversityFooter } from '../../components/layout/UniversityFooter';
import { LiveChatWidget } from '../../components/widget/LiveChatWidget';
import { apiService } from '../../services/api';
import { Program, Scholarship, FAQItemData } from '../../types';

export const LandingPage: React.FC = () => {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [faqs, setFaqs] = useState<FAQItemData[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [programsData, scholarshipsData, faqsData] = await Promise.all([
          apiService.getPrograms(),
          apiService.getScholarships(),
          apiService.getFaqs()
        ]);
        setPrograms(programsData || []);
        setScholarships(scholarshipsData || []);
        setFaqs(faqsData || []);
      } catch (error) {
        console.error('Lỗi tải dữ liệu tuyển sinh:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredPrograms = programs.filter(p => {
    const kw = searchKeyword.toLowerCase().trim();
    if (!kw) return true;
    return (
      (p.name || '').toLowerCase().includes(kw) ||
      (p.code || '').toLowerCase().includes(kw) ||
      (p.faculty_name || '').toLowerCase().includes(kw) ||
      (p.faculty_code || '').toLowerCase().includes(kw) ||
      (p.subject_combinations || '').toLowerCase().includes(kw) ||
      (p.summary || '').toLowerCase().includes(kw)
    );
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <UniversityHeader />

      {/* ========================================================================= */}
      {/* 1. HERO SECTION TUYỂN SINH 2026                                          */}
      {/* ========================================================================= */}
      <section className="relative bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950 text-white py-16 lg:py-24 overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px]"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Cột trái: Tiêu đề & CTA */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7 space-y-6 text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-900/60 border border-blue-700/50 text-amber-300 text-xs font-bold tracking-wide uppercase">
                <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                Tuyển sinh Đại học Chính quy năm 2026
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                TRƯỜNG ĐẠI HỌC <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-300">DATNDVH</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 font-normal leading-relaxed max-w-2xl">
                Môi trường giáo dục đại học đổi mới sáng tạo, tiên phong ứng dụng công nghệ & Trí tuệ Nhân tạo. Đồng hành cùng 2.000 tân sinh viên chinh phục ước mơ nghề nghiệp toàn cầu.
              </p>

              {/* Bento Quick Highlights */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 text-left">
                <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3 hover:border-slate-700 transition-colors backdrop-blur-xs">
                  <div className="text-xl sm:text-2xl font-black text-amber-400">4</div>
                  <div className="text-[11px] font-semibold text-slate-400 mt-0.5">Phương thức xét tuyển</div>
                  <div className="text-[10px] text-slate-500 mt-1">Học bạ, THPT, ĐGNL</div>
                </div>
                <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3 hover:border-slate-700 transition-colors backdrop-blur-xs">
                  <div className="text-xl sm:text-2xl font-black text-emerald-400">2.000</div>
                  <div className="text-[11px] font-semibold text-slate-400 mt-0.5">Chỉ tiêu chính quy</div>
                  <div className="text-[10px] text-slate-500 mt-1">15 ngành mũi nhọn</div>
                </div>
                <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3 hover:border-slate-700 transition-colors backdrop-blur-xs">
                  <div className="text-xl sm:text-2xl font-black text-cyan-400">100%</div>
                  <div className="text-[11px] font-semibold text-slate-400 mt-0.5">Hỗ trợ việc làm</div>
                  <div className="text-[10px] text-slate-500 mt-1">Cam kết doanh nghiệp</div>
                </div>
                <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3 hover:border-slate-700 transition-colors backdrop-blur-xs">
                  <div className="text-xl sm:text-2xl font-black text-indigo-400">RAG AI</div>
                  <div className="text-[11px] font-semibold text-slate-400 mt-0.5">Trợ lý tư vấn 24/7</div>
                  <div className="text-[10px] text-slate-500 mt-1">Trích dẫn số trang</div>
                </div>
              </div>

              {/* Nút hành động */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
                <Link
                  to="/dang-ky-xet-tuyen"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-md bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-sm uppercase tracking-wide shadow-lg shadow-amber-500/20 transition-all transform hover:-translate-y-0.5"
                >
                  Đăng ký xét tuyển ngay <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/chat"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-blue-900/70 hover:bg-blue-800/80 border border-blue-700/60 text-white font-bold text-sm shadow-sm transition-all"
                >
                  <Sparkles className="w-4 h-4 text-cyan-400" /> Trò chuyện cùng Chatbot AI
                </Link>
              </div>
            </motion.div>

            {/* Cột phải: Card tra cứu nhanh */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:col-span-5"
            >
              <div className="bg-white rounded-xl shadow-2xl p-6 sm:p-8 text-slate-900 border border-slate-100">
                <div className="flex items-center gap-2 text-blue-900 font-extrabold text-lg mb-1">
                  <Search className="w-5 h-5 text-amber-500" /> Tra cứu thông tin tuyển sinh 2026
                </div>
                <p className="text-xs text-slate-500 mb-5">
                  Nhập tên ngành, mã ngành hoặc khối thi để xem chỉ tiêu và phương thức xét tuyển
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    document.getElementById('programs-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                      Tìm kiếm ngành học
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={searchKeyword}
                        onChange={(e) => setSearchKeyword(e.target.value)}
                        placeholder="Ví dụ: Công nghệ thông tin, Thiết kế, A00..."
                        className="w-full pl-9 pr-20 py-2.5 rounded-md border border-slate-300 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-900 focus:border-transparent"
                      />
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <button
                        type="submit"
                        className="absolute right-1.5 top-1.5 px-3 py-1 bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold rounded-sm transition-colors"
                      >
                        Tìm
                      </button>
                    </div>
                  </div>

                  <div className="pt-2">
                    <div className="text-xs font-bold text-slate-600 mb-2">Từ khóa gợi ý:</div>
                    <div className="flex flex-wrap gap-1.5">
                      {['Công nghệ thông tin', 'Thiết kế đồ họa', 'Quản trị kinh doanh', 'Marketing số', 'A00', 'D01'].map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => {
                            setSearchKeyword(tag);
                            setTimeout(() => {
                              document.getElementById('programs-section')?.scrollIntoView({ behavior: 'smooth' });
                            }, 50);
                          }}
                          className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-900 text-xs font-medium transition-colors"
                        >
                          {tag}
                        </button>
                      ))}
                      {searchKeyword && (
                        <button
                          type="button"
                          onClick={() => setSearchKeyword('')}
                          className="px-2 py-1 text-xs text-rose-600 hover:underline font-semibold ml-auto"
                        >
                          Xóa
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>Mã trường: <strong className="text-blue-900">DATNDVH</strong></span>
                      <span>Chỉ tiêu: <strong className="text-emerald-600">2.000 SV</strong></span>
                    </div>
                  </div>
                </form>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. 4 PHƯƠNG THỨC XÉT TUYỂN CHÍNH QUY 2026                               */}
      {/* ========================================================================= */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              4 PHƯƠNG THỨC XÉT TUYỂN ĐẠI HỌC 2026
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Trường Đại học DATNDVH áp dụng các phương thức xét tuyển đa dạng, mở rộng cơ hội trúng tuyển sớm cho mọi thí sinh.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 hover:shadow-md transition-shadow relative">
              <div className="w-10 h-10 rounded-md bg-blue-900 text-white flex items-center justify-center font-bold text-sm mb-4">
                PT1
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-2">
                Thi tốt nghiệp THPT 2026
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Xét tuyển dựa trên tổng điểm 3 môn trong tổ hợp xét tuyển đạt mức điểm chuẩn do nhà trường công bố.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 hover:shadow-md transition-shadow relative border-t-4 border-t-amber-500">
              <span className="absolute top-2 right-2 text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                Ưu tiên xét sớm
              </span>
              <div className="w-10 h-10 rounded-md bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-sm mb-4">
                PT2
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-2">
                Xét học bạ THPT
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Xét tổng điểm trung bình 3 môn lớp 12 hoặc tổng 3 học kỳ (lớp 11 và HK1 lớp 12) từ 18.0 - 20.0 điểm.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 hover:shadow-md transition-shadow relative">
              <div className="w-10 h-10 rounded-md bg-indigo-900 text-white flex items-center justify-center font-bold text-sm mb-4">
                PT3
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-2">
                Xét tuyển thẳng Bộ GD&ĐT
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dành cho học sinh đạt giải quốc gia, quốc tế hoặc thuộc diện ưu tiên xét tuyển thẳng theo quy chế hiện hành.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 hover:shadow-md transition-shadow relative">
              <div className="w-10 h-10 rounded-md bg-emerald-800 text-white flex items-center justify-center font-bold text-sm mb-4">
                PT4
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-2">
                Đánh giá năng lực (ĐGNL)
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Sử dụng kết quả kỳ thi ĐGNL của ĐHQGHN (từ 75 điểm) hoặc ĐHQG-HCM (từ 650 điểm).
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. DANH SÁCH NGÀNH ĐÀO TẠO TRỌNG ĐIỂM                                    */}
      {/* ========================================================================= */}
      <section id="programs-section" className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <div className="text-xs font-bold text-blue-900 uppercase tracking-widest mb-1">
                Ngành đào tạo chính quy
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                CÁC NGÀNH ĐÀO TẠO ĐẠI HỌC DATNDVH
              </h2>
            </div>

            <Link
              to="/nganh-hoc"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-900 hover:text-blue-700 transition-colors"
            >
              Xem tất cả ngành đào tạo <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              Đang tải danh sách ngành đào tạo từ cơ sở dữ liệu...
            </div>
          ) : filteredPrograms.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm bg-white rounded-lg border border-slate-200">
              Không tìm thấy ngành đào tạo phù hợp với từ khóa "{searchKeyword}".
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPrograms.map((prog) => (
                <div
                  key={prog.id}
                  className="group bg-white border border-slate-200/80 hover:border-blue-900/40 rounded-xl p-6 flex flex-col justify-between hover:shadow-xl hover:shadow-blue-950/5 transition-all duration-300 transform hover:-translate-y-1 relative"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                      <span className="font-mono bg-blue-50 text-blue-900 font-bold px-2 py-0.5 rounded-md border border-blue-100">
                        Mã: {prog.code}
                      </span>
                      <span className="font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md text-[11px]">
                        {prog.duration_years || '4 năm'}
                      </span>
                    </div>

                    <h3 className="font-black text-lg text-slate-900 mb-1.5 group-hover:text-blue-900 transition-colors">
                      <Link to={`/nganh-hoc/${prog.slug}`}>{prog.name}</Link>
                    </h3>

                    <div className="text-xs text-indigo-700 font-semibold mb-3 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
                      {prog.faculty_name}
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">
                      {prog.summary}
                    </p>

                    {prog.subject_combinations && (
                      <div className="mb-4 pt-2 border-t border-dashed border-slate-100 flex items-center gap-1.5 text-[11px] text-slate-500 flex-wrap">
                        <span className="font-semibold text-slate-700">Tổ hợp:</span>
                        {prog.subject_combinations.split(',').slice(0, 4).map((comb, i) => (
                          <span key={i} className="px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded-sm font-mono text-[10px] font-bold">
                            {comb.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
                    <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Xét học bạ & THPT
                    </span>
                    <Link
                      to={`/nganh-hoc/${prog.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-900 group-hover:text-blue-700 transition-colors"
                    >
                      Chi tiết <ChevronRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. CHÍNH SÁCH HỌC BỔNG KHÁT VỌNG DATNDVH                                  */}
      {/* ========================================================================= */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 uppercase tracking-widest mb-1">
              <Award className="w-4 h-4 text-amber-500" /> Quỹ học bổng tài năng
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              HỌC BỔNG TUYỂN SINH NĂM 2026
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Trường Đại học DATNDVH dành hàng tỷ đồng học bổng nhằm khuyến khích những thí sinh có thành tích xuất sắc.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {scholarships.map((sch) => (
              <div
                key={sch.id}
                className="bg-slate-50 border border-slate-200 rounded-lg p-6 flex flex-col justify-between hover:border-amber-400 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-black text-amber-500">
                      {sch.percentage}
                    </span>
                    <span className="text-xs bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-full">
                      {sch.total_slots} suất
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-slate-900 mb-2">
                    {sch.title}
                  </h3>

                  <div className="text-xs text-slate-600 leading-relaxed space-y-2">
                    <p><strong>Điều kiện xét nhận:</strong> {sch.conditions}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 mt-4">
                  <Link
                    to="/dang-ky-xet-tuyen"
                    className="w-full text-center inline-block py-2 rounded-md bg-blue-900 text-white font-bold text-xs hover:bg-blue-800 transition-colors"
                  >
                    Đăng ký xét học bổng
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. CÂU HỎI THƯỜNG GẶP (FAQ AUDIT CRITERIA #7)                           */}
      {/* ========================================================================= */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              CÂU HỎI THƯỜNG GẶP VỀ TUYỂN SINH
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Giải đáp nhanh các thắc mắc phổ biến của thí sinh và phụ huynh
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq) => (
              <div
                key={faq.id}
                className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs"
              >
                <h4 className="font-bold text-sm text-blue-950 flex items-start gap-2.5">
                  <HelpCircle className="w-4 h-4 text-blue-800 shrink-0 mt-0.5" />
                  {faq.question}
                </h4>
                <p className="text-xs text-slate-600 mt-2.5 pl-6 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. BANNER CTA ĐĂNG KÝ XÉT TUYỂN                                           */}
      {/* ========================================================================= */}
      <section className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 text-center space-y-4">
          <h2 className="text-2xl sm:text-3xl font-black">
            BẠN ĐÃ SẴN SÀNG TRỞ THÀNH TÂN SINH VIÊN ĐẠI HỌC DATNDVH?
          </h2>
          <p className="text-sm text-slate-300 max-w-2xl mx-auto">
            Điền thông tin trực tuyến chỉ mất 2 phút. Ban Tuyển sinh DATNDVH cam kết liên hệ tư vấn trong vòng 24 giờ làm việc.
          </p>
          <div className="pt-2">
            <Link
              to="/dang-ky-xet-tuyen"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm uppercase tracking-wide shadow-lg transition-transform transform hover:scale-105"
            >
              Đăng ký xét tuyển trực tuyến <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <UniversityFooter />
    </div>
  );
};

export default LandingPage;
