import React, { useEffect, useState } from 'react';
import { 
  MessageSquare, 
  Search, 
  Star, 
  User, 
  Bot, 
  RefreshCw, 
  FileText, 
  X,
  Send,
  UserCheck,
  Zap,
  Check,
  AlertCircle,
  HelpCircle,
  ArrowRightLeft,
  Sliders,
  Sparkles
} from 'lucide-react';
import { apiService } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { 
  PromptPersonaEditor, 
  QuickPromptsManager, 
  HandoffTriggerConfig 
} from '../../components/bot-builder';

export const ChatbotConversationsPage: React.FC = () => {
  const { currentUser } = useApp();
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [subTab, setSubTab] = useState<'conversations' | 'persona' | 'prompts' | 'handoff'>('conversations');

  // Detail Modal / Drawer
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [detailData, setDetailData] = useState<{ conversation: any; messages: any[] } | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Staff message input
  const [staffReplyText, setStaffReplyText] = useState('');
  const [sendingStaffReply, setSendingStaffReply] = useState(false);
  const [modeSwitching, setModeSwitching] = useState(false);

  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const loadConversations = async (pageNum = 1, searchQuery = search) => {
    setLoading(true);
    try {
      const res = await apiService.getAdminConversations({
        page: pageNum,
        limit: 15,
        search: searchQuery.trim() || undefined
      });
      if (res && res.data) {
        setConversations(res.data);
        setPage(res.pagination?.page || 1);
        setTotalPages(res.pagination?.totalPages || 1);
        setTotalCount(res.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Lỗi khi tải lịch sử hội thoại Chatbot:', error);
      showToast('Không thể tải danh sách hội thoại!', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConversations(1, search);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadConversations(1, search);
  };

  const handleViewDetail = async (id: string) => {
    setSelectedConvId(id);
    setDetailLoading(true);
    setStaffReplyText('');
    try {
      const res = await apiService.getAdminConversationDetail(id);
      setDetailData(res);
    } catch (error) {
      console.error('Lỗi khi tải chi tiết hội thoại:', error);
      setDetailData(null);
    } finally {
      setDetailLoading(false);
    }
  };

  // Chuyển đổi giữa Chatbot AI và Cán bộ tuyển sinh
  const handleToggleMode = async (targetMode: 'bot' | 'staff') => {
    if (!selectedConvId) return;
    setModeSwitching(true);
    try {
      const res = await apiService.toggleConversationMode(selectedConvId, targetMode);
      if (res.success) {
        showToast(res.message);
        // Cập nhật lại chi tiết hội thoại hiện tại
        const updated = await apiService.getAdminConversationDetail(selectedConvId);
        setDetailData(updated);
        // Đồng bộ lại danh sách
        await loadConversations(page, search);
      }
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Không thể chuyển đổi chế độ tư vấn!', 'error');
    } finally {
      setModeSwitching(false);
    }
  };

  // Cán bộ tuyển sinh gửi tin nhắn
  const handleSendStaffMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedConvId || !staffReplyText.trim()) return;

    setSendingStaffReply(true);
    try {
      const res = await apiService.sendAdminStaffMessage(selectedConvId, staffReplyText.trim());
      if (res.success) {
        showToast('Đã gửi tin nhắn đến thí sinh!');
        setStaffReplyText('');
        // Tải lại tin nhắn mới nhất
        const updated = await apiService.getAdminConversationDetail(selectedConvId);
        setDetailData(updated);
        await loadConversations(page, search);
      }
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Có lỗi khi gửi tin nhắn!', 'error');
    } finally {
      setSendingStaffReply(false);
    }
  };

  const quickReplies = [
    'Chào em, Thầy/Cô thuộc Ban tuyển sinh DATNDVH có thể giúp gì cho em?',
    'Điểm chuẩn ngành CNTT năm nay dự kiến từ 22.0 - 24.0 điểm em nhé.',
    'Trường đang mở cổng nhận hồ sơ xét học bạ đợt 1 đến hết ngày 30/6.',
    'Em có thể để lại số điện thoại để Thầy/Cô gọi tư vấn chi tiết hơn nhé!'
  ];

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto font-sans">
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
            <MessageSquare className="w-6 h-6 text-indigo-600" />
            <span>Hội Thoại Thí Sinh & Chuyển Đổi Trực Tuyến</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Theo dõi phiên hỏi đáp của thí sinh/phụ huynh. Chuyển đổi linh hoạt giữa <strong>Chatbot AI tự động</strong> và <strong>Cán bộ tuyển sinh trực tiếp</strong>.
          </p>
        </div>

        <button
          onClick={() => loadConversations(page, search)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-50 transition shadow-xs self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Làm mới</span>
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-semibold gap-1 overflow-x-auto">
        <button
          onClick={() => setSubTab('conversations')}
          className={`px-4 py-2.5 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
            subTab === 'conversations'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Hội Thoại Thí Sinh ({totalCount})</span>
        </button>

        <button
          onClick={() => setSubTab('persona')}
          className={`px-4 py-2.5 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
            subTab === 'persona'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Bot className="w-3.5 h-3.5" />
          <span>Cấu Hình Prompt & Giọng Điệu AI</span>
        </button>

        <button
          onClick={() => setSubTab('prompts')}
          className={`px-4 py-2.5 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
            subTab === 'prompts'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Gợi Ý Câu Hỏi Nhanh (Chips)</span>
        </button>

        <button
          onClick={() => setSubTab('handoff')}
          className={`px-4 py-2.5 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
            subTab === 'handoff'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Quy Tắc Chuyển Giao Cán Bộ</span>
        </button>
      </div>

      {subTab === 'persona' && <PromptPersonaEditor />}
      {subTab === 'prompts' && <QuickPromptsManager />}
      {subTab === 'handoff' && <HandoffTriggerConfig />}

      {subTab === 'conversations' && (
        <>
          {/* Search Bar & Summary */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm theo chủ đề, họ tên hoặc email..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              />
            </form>

            <p className="text-xs text-slate-500 font-medium">
              Tổng cộng <span className="font-bold text-[#102f4d] dark:text-indigo-300">{totalCount}</span> phiên trao đổi
            </p>
          </div>

      {/* Conversations Table */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 text-xs">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Đang truy xuất lịch sử hội thoại...
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Thí sinh / Người dùng</th>
                  <th className="py-3 px-4">Chủ đề câu hỏi</th>
                  <th className="py-3 px-4 text-center">Chế độ tiếp nhận</th>
                  <th className="py-3 px-4 text-center">Tin nhắn</th>
                  <th className="py-3 px-4 text-center">Đánh giá</th>
                  <th className="py-3 px-4">Thời gian</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {conversations.length > 0 ? (
                  conversations.map((c) => {
                    const isStaffMode = c.chat_mode === 'staff';
                    return (
                      <tr
                        key={c.id}
                        onClick={() => handleViewDetail(c.id)}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition cursor-pointer"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-md bg-[#102f4d] text-white flex items-center justify-center font-bold text-xs uppercase shrink-0">
                              {(c.user_name || 'K')[0]}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-slate-100">{c.user_name || 'Khách vãng lai'}</p>
                              <p className="text-[10px] text-slate-400 font-mono">{c.user_email || 'Chưa đăng nhập'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#102f4d] dark:text-indigo-300 max-w-xs truncate">{c.title || 'Tư vấn tuyển sinh'}</p>
                          {c.last_message && (
                            <p className="text-[10px] text-slate-400 max-w-xs truncate mt-0.5">{c.last_message}</p>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${
                              isStaffMode
                                ? 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                                : 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800'
                            }`}
                          >
                            {isStaffMode ? (
                              <>
                                <UserCheck className="w-3 h-3" /> Cán bộ trực tiếp
                              </>
                            ) : (
                              <>
                                <Bot className="w-3 h-3" /> Chatbot AI
                              </>
                            )}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-bold text-slate-700 dark:text-slate-300">
                          {c.message_count || 1}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {c.rating ? (
                            <span className="inline-flex items-center gap-0.5 font-bold text-amber-500 text-xs">
                              <Star className="w-3 h-3 fill-amber-400" />
                              {c.rating}
                            </span>
                          ) : (
                            <span className="text-slate-300 dark:text-slate-600">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-500 text-[11px]">
                          {new Date(c.updated_at || c.created_at).toLocaleString('vi-VN')}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewDetail(c.id);
                            }}
                            className="px-2.5 py-1 text-[11px] font-semibold text-white bg-[#102f4d] hover:bg-slate-800 rounded transition shadow-xs"
                          >
                            Mở tin nhắn
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Không tìm thấy cuộc hội thoại nào phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
              <span>Trang {page} / {totalPages}</span>
              <div className="flex items-center gap-1">
                <button
                  disabled={page <= 1}
                  onClick={() => loadConversations(page - 1, search)}
                  className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40"
                >
                  Trước
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => loadConversations(page + 1, search)}
                  className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40"
                >
                  Sau
                </button>
              </div>
            </div>
          )}
        </div>
      )}
        </>
      )}

      {/* Drawer / Modal Chi Tiết Tin Nhắn & Chuyển Đổi Chế Độ */}
      {selectedConvId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md w-full max-w-3xl h-[90vh] shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0 bg-slate-50 dark:bg-slate-800/70">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-[#102f4d] dark:text-white">
                    {detailData?.conversation?.title || 'Chi Tiết Phiên Trao Đổi'}
                  </h3>
                  <span className="font-mono text-[10px] text-slate-400">#{selectedConvId}</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Thí sinh: <span className="font-semibold text-slate-700 dark:text-slate-200">{detailData?.conversation?.user_name || 'Khách vãng lai'}</span> • {detailData?.conversation?.user_email || 'Chưa cung cấp email'}
                </p>
              </div>

              {/* BỘ CHUYỂN ĐỔI CHẾ ĐỘ: CHATBOT AI vs CÁN BỘ TUYỂN SINH */}
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <div className="flex items-center p-0.5 rounded-md bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700">
                  <button
                    onClick={() => handleToggleMode('bot')}
                    disabled={modeSwitching || detailData?.conversation?.chat_mode !== 'staff'}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded transition ${
                      detailData?.conversation?.chat_mode !== 'staff'
                        ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    <Bot className="w-3.5 h-3.5" />
                    <span>Chatbot AI</span>
                  </button>

                  <button
                    onClick={() => handleToggleMode('staff')}
                    disabled={modeSwitching || detailData?.conversation?.chat_mode === 'staff'}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded transition ${
                      detailData?.conversation?.chat_mode === 'staff'
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Cán bộ trực tiếp</span>
                  </button>
                </div>

                <button
                  onClick={() => setSelectedConvId(null)}
                  className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Banner Thông Báo Trạng Thái Chế Độ */}
            <div
              className={`px-4 py-2 text-xs flex items-center justify-between border-b ${
                detailData?.conversation?.chat_mode === 'staff'
                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-900/60'
                  : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 border-indigo-200 dark:border-indigo-900/60'
              }`}
            >
              <div className="flex items-center gap-2">
                {detailData?.conversation?.chat_mode === 'staff' ? (
                  <>
                    <UserCheck className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      <strong>Chế độ Cán bộ tuyển sinh trực tiếp:</strong> Chatbot AI đã tạm dừng trả lời tự động. Mọi tin nhắn cán bộ gửi ở bên dưới sẽ đến trực tiếp thí sinh!
                    </span>
                  </>
                ) : (
                  <>
                    <Bot className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>
                      <strong>Chế độ Chatbot AI:</strong> Trợ lý AI RAG đang tự động trả lời thí sinh bằng tài liệu đề án tuyển sinh 2026.
                    </span>
                  </>
                )}
              </div>
              <button
                onClick={() => handleViewDetail(selectedConvId)}
                className="text-[11px] underline font-semibold shrink-0 ml-2"
                title="Tải lại nội dung mới nhất"
              >
                Cập nhật tin mới
              </button>
            </div>

            {/* Modal Message Transcript */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs bg-slate-50/50 dark:bg-slate-950/50">
              {detailLoading ? (
                <div className="p-8 text-center text-slate-400">
                  <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-600" />
                  Đang tải nội dung trao đổi...
                </div>
              ) : detailData?.messages && detailData.messages.length > 0 ? (
                detailData.messages.map((m) => {
                  const isCandidate = m.sender === 'candidate' || m.sender === 'user';
                  const isStaff = m.sender === 'staff';

                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isCandidate ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 text-[10px] text-slate-400">
                        {isCandidate ? (
                          <User className="w-3 h-3 text-slate-500" />
                        ) : isStaff ? (
                          <UserCheck className="w-3 h-3 text-amber-600" />
                        ) : (
                          <Bot className="w-3 h-3 text-indigo-600" />
                        )}

                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {isStaff
                            ? `👨‍💼 ${m.sender_name || 'Cán bộ Tuyển sinh'}`
                            : isCandidate
                            ? 'Thí sinh / Phụ huynh'
                            : 'Trợ lý AI Tuyển sinh'}
                        </span>
                        <span>•</span>
                        <span>{new Date(m.created_at).toLocaleTimeString('vi-VN')}</span>
                      </div>

                      <div
                        className={`max-w-[85%] p-3 rounded-md text-xs leading-relaxed ${
                          isCandidate
                            ? 'bg-[#102f4d] text-white shadow-xs'
                            : isStaff
                            ? 'bg-amber-50 dark:bg-amber-950/50 text-slate-900 dark:text-slate-100 border border-amber-300 dark:border-amber-700'
                            : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{m.content}</p>

                        {/* RAG Sources Citations Inspector (Chỉ hiển thị cho tin nhắn của Bot) */}
                        {m.sources && m.sources.length > 0 && (
                          <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-700/80 space-y-1.5">
                            <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                              <FileText className="w-3 h-3" />
                              <span>Trích dẫn Đề án Tuyển sinh ({m.sources.length}):</span>
                            </p>
                            {m.sources.map((s: any, idx: number) => (
                              <div
                                key={idx}
                                className="bg-slate-50 dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-700 text-[10px] text-slate-600 dark:text-slate-300"
                              >
                                <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-100">
                                  <span>{s.document_name}</span>
                                  {s.confidence_score && (
                                    <span className="text-emerald-600 font-mono">
                                      {(s.confidence_score * 100).toFixed(0)}% khớp
                                    </span>
                                  )}
                                </div>
                                {s.section_title && (
                                  <p className="text-slate-400 mt-0.5">Mục: {s.section_title}</p>
                                )}
                                {s.citation_text && (
                                  <p className="italic text-slate-500 mt-1 bg-white dark:bg-slate-800/80 p-1.5 rounded">
                                    "{s.citation_text}"
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-slate-400 py-8">Chưa có tin nhắn nào trong cuộc hội thoại này.</p>
              )}
            </div>

            {/* Quick Canned Replies */}
            <div className="px-3 pt-2 pb-1 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-1.5 overflow-x-auto text-[11px] scrollbar-none">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide shrink-0">Mẫu câu nhanh:</span>
              {quickReplies.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => setStaffReplyText(q)}
                  className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 hover:text-slate-900 whitespace-nowrap shrink-0 transition"
                >
                  {q.slice(0, 36)}...
                </button>
              ))}
            </div>

            {/* Interactive Chat Input Area for Counselor */}
            <form onSubmit={handleSendStaffMessage} className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2">
              <input
                type="text"
                value={staffReplyText}
                onChange={(e) => setStaffReplyText(e.target.value)}
                placeholder={
                  detailData?.conversation?.chat_mode === 'staff'
                    ? "Nhập câu trả lời gửi trực tiếp cho phụ huynh / thí sinh..."
                    : "Nhập tin nhắn (hệ thống sẽ tự động chuyển sang chế độ Cán bộ tư vấn)..."
                }
                className="flex-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              />

              <button
                type="submit"
                disabled={sendingStaffReply || !staffReplyText.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#102f4d] hover:bg-slate-800 rounded-md transition disabled:opacity-50 shadow-xs shrink-0"
              >
                {sendingStaffReply ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>Gửi trả lời</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
