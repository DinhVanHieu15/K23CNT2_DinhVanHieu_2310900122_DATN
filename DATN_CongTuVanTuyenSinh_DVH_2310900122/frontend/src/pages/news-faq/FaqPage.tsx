import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, Search, ChevronDown, ChevronUp, Sparkles, MessageSquare } from 'lucide-react';
import { UniversityHeader } from '../../components/layout/UniversityHeader';
import { UniversityFooter } from '../../components/layout/UniversityFooter';
import { apiService } from '../../services/api';
import { FAQItemData } from '../../types';

export const FaqPage: React.FC = () => {
  const [faqs, setFaqs] = useState<FAQItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await apiService.getFaqs();
        setFaqs(data || []);
      } catch (err) {
        console.error('Lỗi tải FAQ:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const categories = ['all', ...new Set(faqs.map(f => f.category))];

  const filteredFaqs = faqs.filter(f => {
    const matchCategory = activeCategory === 'all' || f.category === activeCategory;
    const matchSearch = !search.trim() || 
      f.question.toLowerCase().includes(search.toLowerCase()) || 
      f.answer.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  const toggleExpand = (id: number) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <UniversityHeader />

      {/* Hero */}
      <section className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 text-center">
          <div className="inline-block px-3 py-1 rounded-full bg-blue-900/60 border border-blue-700 text-amber-300 text-xs font-bold uppercase mb-2">
            Giải đáp thắc mắc
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            CÂU HỎI THƯỜNG GẶP (FAQ)
          </h1>
          <p className="text-sm text-slate-300 mt-2 max-w-2xl mx-auto">
            Tổng hợp các câu hỏi phổ biến nhất của thí sinh và phụ huynh về phương thức xét tuyển, điểm chuẩn, hồ sơ, học phí và ký túc xá năm 2026.
          </p>

          {/* Search Box */}
          <div className="mt-6 max-w-xl mx-auto relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Nhập từ khóa cần tìm (học phí, học bạ, hồ sơ...)"
              className="w-full pl-10 pr-4 py-3 rounded-md bg-white text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-400"
            />
            <Search className="w-5 h-5 text-slate-400 absolute left-3 top-3.5" />
          </div>
        </div>
      </section>

      <main className="flex-1 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-8">
          
          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-all ${
                  activeCategory === cat
                    ? 'bg-blue-900 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {cat === 'all' ? 'Tất cả câu hỏi' : cat}
              </button>
            ))}
          </div>

          {/* FAQ Accordion List */}
          {loading ? (
            <div className="py-20 text-center text-slate-500">Đang tải danh sách câu hỏi...</div>
          ) : filteredFaqs.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-xl border border-slate-200 p-8">
              <HelpCircle className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <h3 className="text-base font-bold text-slate-800">Không tìm thấy câu hỏi phù hợp</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">Bạn có thể hỏi trực tiếp Trợ lý AI để được giải đáp tức thì.</p>
              <Link
                to="/chat"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-900 text-white rounded-md text-xs font-bold hover:bg-blue-800"
              >
                <Sparkles className="w-4 h-4 text-amber-400" /> Hỏi Chatbot AI ngay
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredFaqs.map((faq) => {
                const isExpanded = expandedId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="bg-white rounded-lg border border-slate-200 overflow-hidden transition-all shadow-2xs"
                  >
                    <button
                      onClick={() => toggleExpand(faq.id)}
                      className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-blue-50 text-blue-900 flex items-center justify-center font-bold text-xs shrink-0">
                          Q
                        </span>
                        <span className="font-bold text-sm sm:text-base text-slate-900">
                          {faq.question}
                        </span>
                      </div>
                      <div className="shrink-0 text-slate-400">
                        {isExpanded ? <ChevronUp className="w-5 h-5 text-blue-900" /> : <ChevronDown className="w-5 h-5" />}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="px-5 pb-5 pt-2 border-t border-slate-100 text-slate-700 text-xs sm:text-sm leading-relaxed bg-slate-50/50">
                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-full bg-amber-50 text-amber-800 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                            A
                          </span>
                          <div className="space-y-2">
                            <p>{faq.answer}</p>
                            <span className="inline-block text-[11px] font-semibold text-blue-800 bg-blue-100/60 px-2 py-0.5 rounded-xs">
                              Chủ đề: {faq.category}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* AI Banner Box */}
          <div className="mt-12 bg-gradient-to-r from-blue-900 to-indigo-900 rounded-xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
            <div>
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" /> Vẫn còn thắc mắc chưa được giải đáp?
              </h3>
              <p className="text-xs text-slate-200 mt-1 max-w-xl">
                Chatbot AI UniAd luôn trực tuyến 24/7, sẵn sàng giải đáp mọi thắc mắc của bạn với thông tin trích xuất chính thức từ Đề án Tuyển sinh 2026.
              </p>
            </div>
            <div className="shrink-0 flex items-center gap-3">
              <Link
                to="/chat"
                className="px-5 py-2.5 rounded-md bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wide transition-colors"
              >
                Trò chuyện với AI
              </Link>
              <Link
                to="/dang-ky-xet-tuyen"
                className="px-5 py-2.5 rounded-md bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs transition-colors"
              >
                Gửi yêu cầu tư vấn
              </Link>
            </div>
          </div>
        </div>
      </main>

      <UniversityFooter />
    </div>
  );
};
