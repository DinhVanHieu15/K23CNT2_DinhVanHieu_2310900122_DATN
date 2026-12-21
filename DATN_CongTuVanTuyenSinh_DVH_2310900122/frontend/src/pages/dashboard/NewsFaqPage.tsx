import React, { useEffect, useState } from 'react';
import { 
  Newspaper, 
  HelpCircle, 
  Plus, 
  Edit3, 
  Trash2, 
  RefreshCw, 
  AlertCircle, 
  Check, 
  X,
  Eye,
  Calendar,
  Layers
} from 'lucide-react';
import { apiService } from '../../services/api';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';

export const NewsFaqPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'news' | 'faqs'>('news');
  const [newsList, setNewsList] = useState<any[]>([]);
  const [faqList, setFaqList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // News Modal State
  const [isNewsModalOpen, setIsNewsModalOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<any | null>(null);
  const [newsForm, setNewsForm] = useState({
    title: '',
    slug: '',
    summary: '',
    content: '',
    status: 'published',
    thumbnailUrl: ''
  });

  // FAQ Modal State
  const [isFaqModalOpen, setIsFaqModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<any | null>(null);
  const [faqForm, setFaqForm] = useState({
    question: '',
    answer: '',
    category: 'Quy chế chung',
    sortOrder: 1
  });

  const [saving, setSaving] = useState(false);
  const [deletingItem, setDeletingItem] = useState<{ type: 'news' | 'faq'; id: number; title: string } | null>(null);
  const [deletingLoading, setDeletingLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [nRes, fRes] = await Promise.all([
        apiService.getNewsArticles({ limit: 50 }),
        apiService.getFaqs()
      ]);
      setNewsList(nRes || []);
      setFaqList(fRes || []);
    } catch (error) {
      console.error('Lỗi khi tải tin tức & FAQ:', error);
      showToast('Không thể tải danh sách tin tức và câu hỏi thường gặp!', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // News Handlers
  const handleOpenAddNews = () => {
    setEditingNews(null);
    setNewsForm({
      title: '',
      slug: '',
      summary: '',
      content: '',
      status: 'published',
      thumbnailUrl: ''
    });
    setIsNewsModalOpen(true);
  };

  const handleOpenEditNews = (n: any) => {
    setEditingNews(n);
    setNewsForm({
      title: n.title || '',
      slug: n.slug || '',
      summary: n.summary || '',
      content: n.content || '',
      status: n.status || 'published',
      thumbnailUrl: n.thumbnail_url || n.thumbnailUrl || ''
    });
    setIsNewsModalOpen(true);
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsForm.title) {
      showToast('Tiêu đề bài viết là bắt buộc!', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...newsForm,
        slug: newsForm.slug || newsForm.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
      };
      if (editingNews) {
        await apiService.updateNewsAdmin(editingNews.id, payload);
        showToast('Cập nhật tin tức tuyển sinh thành công!');
      } else {
        await apiService.createNewsAdmin(payload);
        showToast('Đăng tin tức mới thành công!');
      }
      setIsNewsModalOpen(false);
      await loadData();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Có lỗi khi lưu bài viết!', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteItem = async () => {
    if (!deletingItem) return;
    setDeletingLoading(true);
    try {
      if (deletingItem.type === 'news') {
        await apiService.deleteNewsAdmin(deletingItem.id);
        showToast('Đã xóa bài viết thành công!');
      } else {
        await apiService.deleteFaqAdmin(deletingItem.id);
        showToast('Đã xóa câu hỏi FAQ thành công!');
      }
      setDeletingItem(null);
      await loadData();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Lỗi khi xóa dữ liệu!', 'error');
    } finally {
      setDeletingLoading(false);
    }
  };

  // FAQ Handlers
  const handleOpenAddFaq = () => {
    setEditingFaq(null);
    setFaqForm({ question: '', answer: '', category: 'Quy chế chung', sortOrder: 1 });
    setIsFaqModalOpen(true);
  };

  const handleOpenEditFaq = (f: any) => {
    setEditingFaq(f);
    setFaqForm({
      question: f.question || '',
      answer: f.answer || '',
      category: f.category || 'Quy chế chung',
      sortOrder: Number(f.sort_order || f.sortOrder) || 1
    });
    setIsFaqModalOpen(true);
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqForm.question || !faqForm.answer) {
      showToast('Câu hỏi và câu trả lời là bắt buộc!', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editingFaq) {
        await apiService.updateFaqAdmin(editingFaq.id, faqForm);
        showToast('Cập nhật câu hỏi FAQ thành công!');
      } else {
        await apiService.createFaqAdmin(faqForm);
        showToast('Thêm câu hỏi FAQ mới thành công!');
      }
      setIsFaqModalOpen(false);
      await loadData();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Có lỗi khi lưu FAQ!', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Toast Alert */}
      {toastMsg && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-2.5 rounded-md text-xs font-semibold shadow-md flex items-center gap-2 border ${
            toastMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
              : 'bg-rose-50 text-rose-800 border-rose-300'
          }`}
        >
          {toastMsg.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{toastMsg.text}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#102f4d] dark:text-slate-100 flex items-center gap-2">
            <Newspaper className="w-6 h-6 text-indigo-600" />
            <span>Tin Tức & Câu Hỏi Thường Gặp (FAQ)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Quản trị nội dung bài viết tuyển sinh, thông báo chính thức và ngân hàng hỏi đáp dành cho thí sinh.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="p-2 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition text-slate-600"
            title="Tải lại dữ liệu"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          {activeTab === 'news' ? (
            <button
              onClick={handleOpenAddNews}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#102f4d] hover:bg-slate-800 rounded-md transition shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Đăng Bài Viết Mới</span>
            </button>
          ) : (
            <button
              onClick={handleOpenAddFaq}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#102f4d] hover:bg-slate-800 rounded-md transition shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Câu Hỏi FAQ</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-200 dark:bg-slate-800 rounded-md self-start w-fit">
        <button
          onClick={() => setActiveTab('news')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
            activeTab === 'news'
              ? 'bg-white dark:bg-slate-900 text-[#102f4d] dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          Tin Tức Tuyển Sinh ({newsList.length})
        </button>
        <button
          onClick={() => setActiveTab('faqs')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
            activeTab === 'faqs'
              ? 'bg-white dark:bg-slate-900 text-[#102f4d] dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          Ngân Hàng FAQ ({faqList.length})
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 text-xs">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Đang truy xuất dữ liệu nội dung...
        </div>
      ) : activeTab === 'news' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Tiêu đề bài viết</th>
                  <th className="py-3 px-4">Chuyên mục</th>
                  <th className="py-3 px-4 text-center">Trạng thái</th>
                  <th className="py-3 px-4 text-center">Lượt xem</th>
                  <th className="py-3 px-4">Ngày đăng</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {newsList.length > 0 ? (
                  newsList.map((n) => (
                    <tr key={n.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900 dark:text-slate-100 max-w-md truncate">{n.title}</p>
                        {n.summary && (
                          <p className="text-[10px] text-slate-400 max-w-md truncate mt-0.5">{n.summary}</p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        {n.category_name || 'Thông báo tuyển sinh'}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            n.status === 'published'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {n.status === 'published' ? 'Đã xuất bản' : 'Bản nháp'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-mono font-semibold text-slate-700 dark:text-slate-300">
                        {n.view_count || n.views || 0}
                      </td>
                      <td className="py-3 px-4 text-slate-500 text-[11px]">
                        {n.published_at ? new Date(n.published_at).toLocaleDateString('vi-VN') : '—'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEditNews(n)}
                            className="p-1 rounded text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            title="Sửa bài viết"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeletingItem({ type: 'news', id: n.id, title: n.title })}
                            className="p-1 rounded text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                            title="Xóa bài viết"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      Chưa có bài viết tin tức nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {faqList.length > 0 ? (
            faqList.map((f) => (
              <div
                key={f.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400">
                        {f.category || 'Chung'}
                      </span>
                      <h3 className="font-bold text-sm text-[#102f4d] dark:text-white">
                        {f.question}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap pl-1 pt-1 leading-relaxed">
                      {f.answer}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleOpenEditFaq(f)}
                      className="p-1.5 rounded text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      title="Sửa FAQ"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeletingItem({ type: 'faq', id: f.id, title: f.question })}
                      className="p-1.5 rounded text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                      title="Xóa FAQ"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white rounded-md border p-8 text-center text-slate-400 text-xs">
              Chưa có câu hỏi thường gặp nào.
            </div>
          )}
        </div>
      )}

      {/* Modal Thêm / Sửa Bài Viết */}
      {isNewsModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md w-full max-w-xl shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-[#102f4d] dark:text-white">
                {editingNews ? 'Cập Nhật Bài Viết Tuyển Sinh' : 'Đăng Bài Viết Mới'}
              </h3>
              <button onClick={() => setIsNewsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNews} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Tiêu đề bài viết *</label>
                <input
                  type="text"
                  required
                  value={newsForm.title}
                  onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                  placeholder="VD: Thông báo nhận hồ sơ xét tuyển học bạ đợt 1 năm 2026"
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Tóm tắt ngắn</label>
                <textarea
                  rows={2}
                  value={newsForm.summary}
                  onChange={(e) => setNewsForm({ ...newsForm, summary: e.target.value })}
                  placeholder="Mô tả ngắn gọn xuất hiện ở trang chủ..."
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                ></textarea>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Nội dung chi tiết *</label>
                <textarea
                  rows={6}
                  required
                  value={newsForm.content}
                  onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })}
                  placeholder="Nội dung bài viết đầy đủ..."
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsNewsModalOpen(false)}
                  className="px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-50 font-medium"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-1.5 bg-[#102f4d] text-white rounded-md hover:bg-slate-800 font-semibold flex items-center gap-1.5 disabled:opacity-60"
                >
                  {saving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Lưu bài viết</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Thêm / Sửa FAQ */}
      {isFaqModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md w-full max-w-md shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-[#102f4d] dark:text-white">
                {editingFaq ? 'Cập Nhật Câu Hỏi FAQ' : 'Thêm Câu Hỏi FAQ Mới'}
              </h3>
              <button onClick={() => setIsFaqModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveFaq} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Chuyên mục câu hỏi</label>
                <input
                  type="text"
                  value={faqForm.category}
                  onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })}
                  placeholder="VD: Xét học bạ, Học phí, Ký túc xá..."
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Câu hỏi thí sinh hay gặp *</label>
                <input
                  type="text"
                  required
                  value={faqForm.question}
                  onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                  placeholder="VD: Trường có chính sách miễn giảm học phí cho con thương binh không?"
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Câu trả lời chính thức *</label>
                <textarea
                  rows={4}
                  required
                  value={faqForm.answer}
                  onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                  placeholder="Nhập nội dung giải đáp rõ ràng, chính xác..."
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsFaqModalOpen(false)}
                  className="px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-50 font-medium"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-1.5 bg-[#102f4d] text-white rounded-md hover:bg-slate-800 font-semibold flex items-center gap-1.5 disabled:opacity-60"
                >
                  {saving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Lưu FAQ</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal Xác nhận Xóa Tin tức / FAQ */}
      <ConfirmDeleteModal
        isOpen={!!deletingItem}
        onClose={() => setDeletingItem(null)}
        onConfirm={confirmDeleteItem}
        title={deletingItem?.type === 'news' ? 'Xác nhận xóa bài viết' : 'Xác nhận xóa câu hỏi FAQ'}
        itemName={deletingItem?.title}
        description={
          deletingItem?.type === 'news'
            ? 'Bài viết tuyển sinh này sẽ bị xóa khỏi cổng thông tin và không thể khôi phục.'
            : 'Câu hỏi thường gặp này sẽ bị xóa khỏi cơ sở tri thức hệ thống.'
        }
        confirmText="Xác nhận xóa"
        loading={deletingLoading}
      />
    </div>
  );
};
