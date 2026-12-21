import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Newspaper, 
  Calendar, 
  ChevronRight, 
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { UniversityHeader } from '../../components/layout/UniversityHeader';
import { UniversityFooter } from '../../components/layout/UniversityFooter';
import { apiService } from '../../services/api';
import { NewsArticleItem } from '../../types';

export const NewsPage: React.FC = () => {
  const [articles, setArticles] = useState<NewsArticleItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await apiService.getNewsArticles();
        setArticles(data || []);
      } catch (err) {
        console.error('Lỗi tải tin tức:', err);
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
      <section className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 text-center max-w-3xl">
          <div className="inline-block px-3 py-1 rounded-full bg-blue-900/60 border border-blue-700 text-amber-300 text-xs font-bold uppercase mb-2">
            Bản tin Đại học
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            TIN TỨC & THÔNG BÁO TUYỂN SINH
          </h1>
          <p className="text-sm text-slate-300 mt-2">
            Cập nhật các thông báo mới nhất về quy chế tuyển sinh, học bổng và các hoạt động nổi bật tại Trường Đại học DATNDVH.
          </p>
        </div>
      </section>

      <main className="flex-1 py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-8">
          
          {loading ? (
            <div className="py-20 text-center text-slate-500">Đang tải tin tức...</div>
          ) : articles.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-xl border border-slate-200">
              <p className="text-sm text-slate-500">Chưa có bài viết mới.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {articles.map((item) => (
                <article
                  key={item.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
                >
                  <div>
                    {item.thumbnail_url && (
                      <div className="h-48 overflow-hidden bg-slate-100">
                        <img
                          src={item.thumbnail_url}
                          alt={item.title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                        <span className="font-bold text-blue-900 bg-blue-50 px-2 py-0.5 rounded-sm">
                          {item.category_name}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {new Date(item.published_at).toLocaleDateString('vi-VN')}
                        </span>
                      </div>

                      <h3 className="font-extrabold text-base text-slate-900 mb-2 hover:text-blue-900 line-clamp-2">
                        {item.title}
                      </h3>

                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2 border-t border-slate-100">
                    <Link
                      to={`/tin-tuc/${item.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-900 hover:text-blue-700"
                    >
                      Đọc chi tiết bài viết <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

        </div>
      </main>

      <UniversityFooter />
    </div>
  );
};
export default NewsPage;
