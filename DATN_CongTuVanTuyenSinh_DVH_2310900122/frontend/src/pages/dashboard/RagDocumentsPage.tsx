import React, { useEffect, useState, useRef } from 'react';
import { 
  Database, 
  UploadCloud, 
  RefreshCw, 
  FileText, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Plus, 
  FileCheck,
  Check,
  X,
  Layers,
  ExternalLink,
  Eye,
  BookOpen,
  Link2,
  Trash2
} from 'lucide-react';
import { apiService } from '../../services/api';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';

export const RagDocumentsPage: React.FC = () => {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [reindexingId, setReindexingId] = useState<number | null>(null);

  // Manual Add Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [totalChunks, setTotalChunks] = useState(25);
  const [creating, setCreating] = useState(false);

  // URL Ingest Modal
  const [isUrlModalOpen, setIsUrlModalOpen] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [urlTitle, setUrlTitle] = useState('');
  const [ingestingUrl, setIngestingUrl] = useState(false);

  // View Chunks Modal
  const [selectedDoc, setSelectedDoc] = useState<any | null>(null);
  const [docChunks, setDocChunks] = useState<any[]>([]);
  const [loadingChunks, setLoadingChunks] = useState(false);

  // Delete Modal
  const [deletingDoc, setDeletingDoc] = useState<{ id: number; title: string } | null>(null);
  const [deletingLoading, setDeletingLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 4000);
  };

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const data = await apiService.getAdminDocuments();
      setDocuments(data || []);
    } catch (error) {
      console.error('Lỗi khi tải danh sách tài liệu RAG:', error);
      showToast('Không thể tải danh sách tài liệu tri thức!', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleViewChunks = async (doc: any) => {
    setSelectedDoc(doc);
    setLoadingChunks(true);
    setDocChunks([]);
    try {
      const data = await apiService.getDocumentChunksAdmin(doc.id);
      if (data && Array.isArray(data.chunks)) {
        setDocChunks(data.chunks);
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Không thể tải nội dung chi tiết của tài liệu!', 'error');
    } finally {
      setLoadingChunks(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await apiService.uploadDocumentFile(formData);

      if (res.success && res.data) {
        // Sau khi upload file an toàn, tạo knowledge_document trong MySQL kèm chunks nếu là file text
        const chunks = res.data.extractedChunks || [];
        await apiService.createKnowledgeDocument({
          title: file.name.replace(/\.[^/.]+$/, ''),
          totalChunks: chunks.length > 0 ? chunks.length : Math.max(10, Math.round(file.size / 1500)),
          filePath: res.data.path,
          chunks
        });
        showToast(`Đã tải lên và lập chỉ mục đề án: "${file.name}" (${chunks.length > 0 ? chunks.length + ' chunks đã trích xuất' : 'Indexed'})!`);
        await loadDocuments();
      }
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Lỗi khi tải tệp tài liệu lên máy chủ!', 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleReindex = async (id: number, docTitle: string) => {
    setReindexingId(id);
    try {
      const res = await apiService.reindexKnowledgeDocument(id);
      showToast(res.message || `Đã tái lập chỉ mục thành công cho ${docTitle}!`);
      await loadDocuments();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Lỗi khi tái lập chỉ mục tài liệu!', 'error');
    } finally {
      setReindexingId(null);
    }
  };

  const handleUrlIngest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setIngestingUrl(true);
    try {
      const res = await apiService.ingestDocumentFromUrl({
        url: urlInput.trim(),
        title: urlTitle.trim() || undefined
      });
      showToast(res.message || 'Đã nạp và trích xuất thành công tài liệu từ liên kết!');
      setIsUrlModalOpen(false);
      setUrlInput('');
      setUrlTitle('');
      await loadDocuments();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Không thể cào dữ liệu từ đường link web!', 'error');
    } finally {
      setIngestingUrl(false);
    }
  };

  const confirmDeleteDoc = async () => {
    if (!deletingDoc) return;
    setDeletingLoading(true);
    try {
      await apiService.deleteKnowledgeDocument(deletingDoc.id);
      showToast(`Đã xóa tài liệu "${deletingDoc.title}"!`);
      setDeletingDoc(null);
      await loadDocuments();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Lỗi khi xóa tài liệu!', 'error');
    } finally {
      setDeletingLoading(false);
    }
  };

  const handleManualCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    try {
      await apiService.createKnowledgeDocument({
        title: title.trim(),
        totalChunks: Number(totalChunks) || 20
      });
      showToast('Đã thêm tài liệu đề án tuyển sinh thành công!');
      setIsModalOpen(false);
      setTitle('');
      await loadDocuments();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Có lỗi khi tạo tài liệu!', 'error');
    } finally {
      setCreating(false);
    }
  };

  const totalChunksSum = documents.reduce((acc, curr) => acc + (Number(curr.total_chunks) || 0), 0);
  const indexedCount = documents.filter((d) => d.status === 'indexed').length;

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
            <Database className="w-6 h-6 text-indigo-600" />
            <span>Quản Lý Tài Liệu Tri Thức AI (RAG Ingestion)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Đề án tuyển sinh, quy chế xét tuyển & cơ sở dữ liệu vector chunks phục vụ Chatbot AI sinh viên.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".pdf,.docx,.doc,.txt"
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#102f4d] hover:bg-slate-800 rounded-md transition shadow-xs disabled:opacity-60"
          >
            {uploading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
            <span>{uploading ? 'Đang phân tích...' : 'Tải file (TXT/DOC/PDF)'}</span>
          </button>

          <button
            onClick={() => setIsUrlModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-md hover:bg-blue-100 transition shadow-xs"
          >
            <Link2 className="w-4 h-4" />
            <span>Nạp từ Link Web</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 transition shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Khai báo thủ công</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Tổng Đề Án & Văn Bản</p>
          <p className="text-2xl font-extrabold text-[#102f4d] dark:text-white mt-2">{documents.length}</p>
          <p className="text-[11px] text-slate-400 mt-1">Cơ sở dữ liệu tuyển sinh 2026</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Đã Lập Chỉ Mục (Indexed)</p>
          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-2">{indexedCount}</p>
          <p className="text-[11px] text-emerald-600 mt-1">Sẵn sàng phản hồi cho thí sinh</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Vector Chunks Metadata</p>
          <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-2">{totalChunksSum}</p>
          <p className="text-[11px] text-slate-400 mt-1">Đoạn ngữ cảnh trích dẫn semantic</p>
        </div>
      </div>

      {/* Documents Table */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 text-xs">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Đang truy xuất danh sách tài liệu RAG...
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Tên tài liệu / Đề án</th>
                  <th className="py-3 px-4 text-center">Năm tuyển sinh</th>
                  <th className="py-3 px-4 text-center">Tổng Vector Chunks</th>
                  <th className="py-3 px-4 text-center">Trạng thái RAG</th>
                  <th className="py-3 px-4">Thời gian cập nhật</th>
                  <th className="py-3 px-4 text-right">Thao tác Ingestion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {documents.length > 0 ? (
                  documents.map((doc) => (
                    <tr key={doc.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-slate-100">{doc.title}</p>
                            {doc.file_path && (
                              <p className="text-[10px] text-slate-400 font-mono truncate max-w-xs">{doc.file_path}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold text-slate-700 dark:text-slate-300">
                        {doc.admission_year || 2026}
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold font-mono text-indigo-600 dark:text-indigo-400">
                        {doc.total_chunks || 15}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                            doc.status === 'indexed'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:border-emerald-800'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {doc.status === 'indexed' ? (
                            <>
                              <FileCheck className="w-3 h-3" /> Đã Lập Chỉ Mục (Indexed)
                            </>
                          ) : (
                            <>
                              <Clock className="w-3 h-3" /> Chờ xử lý ({doc.status})
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                        {doc.uploaded_at ? new Date(doc.uploaded_at).toLocaleString('vi-VN') : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleViewChunks(doc)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded border border-slate-300 dark:border-slate-700 transition"
                            title="Xem chi tiết các đoạn văn bản (chunks) bên trong file"
                          >
                            <Eye className="w-3.5 h-3.5 text-blue-600" />
                            <span>Xem nội dung ({doc.total_chunks || 0})</span>
                          </button>

                          <button
                            onClick={() => handleReindex(doc.id, doc.title)}
                            disabled={reindexingId === doc.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 rounded border border-indigo-200 dark:border-indigo-800 transition disabled:opacity-60"
                            title="Tái phân tích & trích xuất vector embeddings"
                          >
                            <RefreshCw className={`w-3 h-3 ${reindexingId === doc.id ? 'animate-spin' : ''}`} />
                            <span>{reindexingId === doc.id ? 'Đang Re-index...' : 'Tái lập chỉ mục'}</span>
                          </button>

                          <button
                            onClick={() => setDeletingDoc({ id: doc.id, title: doc.title })}
                            className="inline-flex items-center p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                            title="Xóa tài liệu"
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
                      Chưa có tài liệu RAG nào được nạp vào hệ thống.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Xem Nội Dung Chi Tiết (Chunks Viewer) */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-full max-w-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
            {/* Header Modal */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-4 bg-slate-50 dark:bg-slate-800/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    {selectedDoc.title}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Mã tài liệu: #{selectedDoc.id} • Tổng: {docChunks.length} đoạn tri thức đã trích xuất
                    {selectedDoc.file_path && ` • Đường dẫn: ${selectedDoc.file_path}`}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedDoc(null)} 
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Nội dung danh sách chunks */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {loadingChunks ? (
                <div className="py-12 text-center text-slate-500 text-xs flex flex-col items-center justify-center gap-2">
                  <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
                  Đang tải nội dung văn bản bên trong file...
                </div>
              ) : docChunks.length > 0 ? (
                docChunks.map((chunk) => (
                  <div 
                    key={chunk.id} 
                    className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80 space-y-2 hover:border-blue-300 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-blue-900 dark:text-blue-400 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5" />
                        Chunk #{chunk.chunk_index}: {chunk.section_title || 'Đoạn trích thông tin'}
                      </span>
                      {chunk.page_number && (
                        <span className="text-[10px] bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded font-mono">
                          Trang {chunk.page_number}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed border-l-2 border-blue-400 pl-3 bg-white dark:bg-slate-900/60 p-2.5 rounded-r">
                      {chunk.chunk_text}
                    </p>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-slate-400 text-xs">
                  Tài liệu này chưa có đoạn trích (chunks) nào được trích xuất trong cơ sở dữ liệu.
                </div>
              )}
            </div>

            {/* Footer Modal */}
            <div className="border-t border-slate-200 dark:border-slate-800 px-5 py-3 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">
                Toàn bộ các đoạn trên là dữ liệu duy nhất mà Chatbot AI được phép tra cứu để phản hồi.
              </span>
              <button
                type="button"
                onClick={() => setSelectedDoc(null)}
                className="px-4 py-1.5 bg-[#102f4d] hover:bg-slate-800 text-white rounded text-xs font-semibold"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Khai Báo Thủ Công */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md w-full max-w-md shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-[#102f4d] dark:text-white">
                Khai Báo Tài Liệu Đề Án Mới
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleManualCreate} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tiêu đề tài liệu / Đề án tuyển sinh *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Đề án tuyển sinh trình độ đại học năm 2026"
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Số lượng Chunks dự kiến
                </label>
                <input
                  type="number"
                  min="5"
                  value={totalChunks}
                  onChange={(e) => setTotalChunks(Number(e.target.value))}
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-50 font-medium"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-1.5 bg-[#102f4d] text-white rounded-md hover:bg-slate-800 font-semibold flex items-center gap-1.5 disabled:opacity-60"
                >
                  {creating && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Tạo tài liệu</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal Xác nhận Xóa Tài liệu */}
      <ConfirmDeleteModal
        isOpen={!!deletingDoc}
        onClose={() => setDeletingDoc(null)}
        onConfirm={confirmDeleteDoc}
        title="Xác nhận xóa tài liệu RAG"
        itemName={deletingDoc?.title}
        description="Tài liệu này cùng toàn bộ các đoạn văn bản (chunks) đã lập chỉ mục sẽ bị xóa khỏi kho tri thức của Chatbot AI."
        confirmText="Xác nhận xóa"
        loading={deletingLoading}
      />
    </div>
  );
};
