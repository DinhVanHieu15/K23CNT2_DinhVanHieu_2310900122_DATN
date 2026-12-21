import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, ChevronRight, ArrowLeft, Tag, Share2, Sparkles } from 'lucide-react';
import { UniversityHeader } from '../../components/layout/UniversityHeader';
import { UniversityFooter } from '../../components/layout/UniversityFooter';
import { apiService } from '../../services/api';
import { NewsArticleItem } from '../../types';

export const NewsDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<NewsArticleItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!slug) return;
      try {
        const data = await apiService.getNewsDetail(slug);
        setArticle(data || null);
      } catch (err) {
        console.error('Lỗi tải bài viết:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slug]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <UniversityHeader />

      {/* Breadcrumb */}
      <div className="bg-slate-100 border-b border-slate-200 py-3">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 flex items-center gap-2 text-xs text-slate-500">
          <Link to="/" className="hover:text-blue-900">Trang chủ</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/tin-tuc" className="hover:text-blue-900">Tin tức</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-800 font-medium truncate max-w-xs">{article?.title || 'Chi tiết bài viết'}</span>
        </div>
      </div>

      <main className="flex-1 py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-8">
          <Link
            to="/tin-tuc"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-900 hover:text-blue-700 mb-6"
          >
            <ArrowLeft className="w-4 h-4" /> Quay lại danh sách tin tức
          </Link>

          {loading ? (
            <div className="py-20 text-center text-slate-500">Đang tải bài viết...</div>
          ) : !article ? (
            <div className="py-16 text-center bg-white rounded-xl border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900 mb-2">Không tìm thấy bài viết</h2>
              <p className="text-xs text-slate-500 mb-4">Bài viết có thể đã được gỡ hoặc đường dẫn không chính xác.</p>
              <Link to="/tin-tuc" className="text-xs font-bold text-blue-900 underline">Về trang tin tức</Link>
            </div>
          ) : (
            <article className="bg-white rounded-xl border border-slate-200 p-6 sm:p-10 shadow-xs">
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                <span className="font-bold text-blue-900 bg-blue-50 px-2.5 py-1 rounded-sm">
                  {article.category_name}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-slate-500">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {new Date(article.published_at).toLocaleDateString('vi-VN')}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug mb-4">
                {article.title}
              </h1>

              <div className="p-4 bg-slate-50 border-l-4 border-blue-900 text-sm font-medium text-slate-700 leading-relaxed mb-6">
                {article.summary}
              </div>

              {article.thumbnail_url && (
                <div className="rounded-lg overflow-hidden mb-8 border border-slate-100">
                  <img
                    src={article.thumbnail_url}
                    alt={article.title}
                    className="w-full max-h-[420px] object-cover"
                  />
                </div>
              )}

              <div className="prose max-w-none text-slate-700 text-sm leading-relaxed space-y-4">
                {article.content ? (
                  <div dangerouslySetInnerHTML={{ __html: article.content.replace(/\n/g, '<br/>') }} />
                ) : (
                  <p>{article.summary}</p>
                )}
              </div>

              <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
                <div className="flex items-center gap-1.5 font-medium">
                  <Tag className="w-3.5 h-3.5 text-slate-400" />
                  <span>Trường Đại học DATNDVH • Tuyển sinh 2026</span>
                </div>
                <div className="flex items-center gap-3">
                  <Link
                    to="/dang-ky-xet-tuyen"
                    className="px-4 py-2 bg-amber-500 text-slate-950 font-bold rounded-md hover:bg-amber-600 transition-colors"
                  >
                    Đăng ký tư vấn ngay
                  </Link>
                </div>
              </div>
            </article>
          )}
        </div>
      </main>

      <UniversityFooter />
    </div>
  );
};
