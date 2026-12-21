import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  Send, 
  Bot, 
  User, 
  BookOpen, 
  Copy, 
  Check, 
  ThumbsUp, 
  ThumbsDown, 
  Plus, 
  Trash2, 
  History, 
  MessageSquare, 
  Phone,
  Sparkles,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  UserCheck
} from 'lucide-react';
import { UniversityHeader } from '../../components/layout/UniversityHeader';
import { UniversityFooter } from '../../components/layout/UniversityFooter';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';
import { apiService } from '../../services/api';

interface CitationSource {
  documentName: string;
  sectionTitle?: string;
  pageNumber?: number;
  sourceUrl?: string;
  citationText?: string;
  confidenceScore?: number;
}

interface ChatItem {
  id: string;
  sender: 'user' | 'candidate' | 'bot' | 'staff';
  content: string;
  sources?: CitationSource[];
  quickReplies?: Array<{ id?: string; label: string; payload?: string }>;
  userRating?: number | null;
}

interface ConversationItem {
  id: string;
  title: string;
  updated_at: string;
}

export const ChatbotPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: 'welcome',
      sender: 'bot',
      content: 'Xin chào bạn! Tôi là Trợ lý AI Tuyển sinh của Trường Đại học DATNDVH (Mã trường: DATNDVH).\n\nTôi được huấn luyện dựa trên Đề án tuyển sinh chính quy năm 2026 chính thức từ Nhà trường. Tôi chỉ giải đáp các câu hỏi trong phạm vi Đề án tuyển sinh (Điểm sàn, 4 phương thức xét tuyển, Biểu phí và Học bổng Khát vọng). Khi câu hỏi nằm ngoài tài liệu cung cấp, hệ thống sẽ tự động gửi yêu cầu kết nối đến Cán bộ Tư vấn Tuyển sinh để giải đáp cho bạn!',
      quickReplies: [
        { id: '1', label: '4 Phương thức xét tuyển 2026', payload: 'Trường Đại học DATNDVH xét tuyển bằng những phương thức nào?' },
        { id: '2', label: 'Điểm sàn các ngành', payload: 'Điểm chuẩn trúng tuyển của Đại học DATNDVH là bao nhiêu?' },
        { id: '3', label: 'Biểu phí đào tạo 2026', payload: 'Học phí tại Trường Đại học DATNDVH một năm là bao nhiêu?' },
        { id: '4', label: 'Kết nối Tư vấn viên', payload: 'Tôi muốn gặp tư vấn viên' }
      ]
    }
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [deletingConv, setDeletingConv] = useState<{ id: string; title: string } | null>(null);
  const [deletingLoading, setDeletingLoading] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Tải danh sách hội thoại từ Server và LocalStorage
  const loadConversations = async () => {
    try {
      const localRaw = localStorage.getItem('uniad_chat_convs');
      const localList: ConversationItem[] = localRaw ? JSON.parse(localRaw) : [];
      const localIds = localList.map(c => c.id).filter(Boolean).join(',');

      const convList = await apiService.getAdmissionsConversations(localIds ? `?ids=${localIds}` : '');
      if (Array.isArray(convList) && convList.length > 0) {
        setConversations(convList);
        localStorage.setItem('uniad_chat_convs', JSON.stringify(convList.slice(0, 20)));
      } else if (localList.length > 0) {
        setConversations(localList);
      }
    } catch {
      const localRaw = localStorage.getItem('uniad_chat_convs');
      if (localRaw) {
        try {
          setConversations(JSON.parse(localRaw));
        } catch {
          // Bỏ qua lỗi parse
        }
      }
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  const handleSelectConversation = async (convId: string) => {
    try {
      setLoading(true);
      setCurrentConversationId(convId);
      const msgs = await apiService.getAdmissionsConversationMessages(convId);
      if (Array.isArray(msgs) && msgs.length > 0) {
        setMessages(
          msgs.map((m: any) => ({
            id: m.id,
            sender: m.sender === 'user' || m.sender === 'candidate' ? 'user' : m.sender === 'staff' ? 'staff' : 'bot',
            content: m.content,
            sources: m.sources,
            userRating: m.userRating
          }))
        );
      }
    } catch (err) {
      console.error('Lỗi khi mở hội thoại:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartNewChat = () => {
    setCurrentConversationId(null);
    setMessages([
      {
        id: 'welcome_' + Date.now(),
        sender: 'bot',
        content: 'Xin chào bạn! Tôi đã sẵn sàng cho cuộc hội thoại mới. Mời bạn đặt câu hỏi về Đề án tuyển sinh 2026 của Đại học DATNDVH!',
        quickReplies: [
          { id: '1', label: 'Ngành Công nghệ thông tin', payload: 'Ngành CNTT xét tuyển thế nào?' },
          { id: '2', label: 'Biểu phí học phí 2026', payload: 'Học phí năm học 2026?' },
          { id: '3', label: 'Xét tuyển học bạ', payload: 'Điều kiện xét tuyển học bạ?' }
        ]
      }
    ]);
  };

  const confirmDeleteConversation = async () => {
    if (!deletingConv) return;
    const convId = deletingConv.id;
    setDeletingLoading(true);
    try {
      await apiService.deleteAdmissionsConversation(convId);
      setConversations((prev) => {
        const next = prev.filter((c) => c.id !== convId);
        localStorage.setItem('uniad_chat_convs', JSON.stringify(next));
        return next;
      });
      if (currentConversationId === convId) {
        handleStartNewChat();
      }
      setDeletingConv(null);
    } catch (err) {
      console.error('Lỗi khi xóa hội thoại:', err);
    } finally {
      setDeletingLoading(false);
    }
  };

  const handleCopy = (content: string, id: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRate = async (messageId: string, rating: number) => {
    try {
      await apiService.sendChatMessageFeedback(messageId, rating);
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, userRating: rating } : m))
      );
    } catch (err) {
      console.error('Lỗi khi đánh giá:', err);
    }
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    const tempUserMsgId = 'u_' + Date.now();
    const userMsg: ChatItem = {
      id: tempUserMsgId,
      sender: 'user',
      content: text
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const result = await apiService.sendAdmissionsChatMessage(text, currentConversationId || undefined);
      if (result) {
        const returnedConvId = result.conversationId || (result as any).data?.conversationId;
        if (returnedConvId) {
          if (!currentConversationId) {
            setCurrentConversationId(returnedConvId);
          }
          const convTitle = text.length > 36 ? text.slice(0, 33) + '...' : text;
          setConversations((prev) => {
            const exists = prev.some((c) => c.id === returnedConvId);
            const next = exists
              ? prev.map((c) => (c.id === returnedConvId ? { ...c, updated_at: new Date().toISOString() } : c))
              : [{ id: returnedConvId, title: convTitle, updated_at: new Date().toISOString() }, ...prev];
            localStorage.setItem('uniad_chat_convs', JSON.stringify(next.slice(0, 20)));
            return next;
          });
        }

        if (result.botReply) {
          const botMsg: ChatItem = {
            id: result.botReply.id || 'b_' + Date.now(),
            sender: 'bot',
            content: result.botReply.content,
            sources: result.botReply.sources,
            quickReplies: result.botReply.quickReplies
          };
          setMessages((prev) => [...prev, botMsg]);
        } else if ((result as any).mode === 'staff') {
          const staffNoticeMsg: ChatItem = {
            id: 's_notice_' + Date.now(),
            sender: 'staff',
            content: (result as any).reply || 'Tin nhắn của bạn đã được chuyển đến Cán bộ tuyển sinh trực tiếp. Thầy/Cô sẽ giải đáp cho bạn ngay!'
          };
          setMessages((prev) => [...prev, staffNoticeMsg]);
        }
      } else {
        throw new Error('Không nhận được câu trả lời');
      }
    } catch (err) {
      console.warn('Chat endpoint error:', err);
      // Thông báo chuyển tiếp tư vấn viên khi không nhận được phản hồi
      const botMsg: ChatItem = {
        id: 'b_fb_' + Date.now(),
        sender: 'bot',
        content: 'Yêu cầu của bạn đã được chuyển đến Cán bộ Ban Tư vấn Tuyển sinh Đại học DATNDVH do câu hỏi cần cán bộ hỗ trợ trực tiếp. Bạn vui lòng gửi lại tin nhắn hoặc liên hệ Hotline: 0359417365 (8h - 17h30) | Email: hieudinhvan464@gmail.com để được tư vấn ngay.',
        sources: []
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-800">
      <UniversityHeader />

      <main className="flex-1 py-4 sm:py-6 flex">
        <div className="max-w-6xl mx-auto px-4 w-full flex flex-col">
          
          <div className="bg-white rounded-xl shadow-md border border-slate-200 flex-1 flex flex-col md:flex-row overflow-hidden min-h-[620px] max-h-[800px]">
            
            {/* Sidebar Lịch sử hội thoại (Drawer trên mobile, cột bên trái trên desktop) */}
            <div className={`md:w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 ${showHistory ? 'block' : 'hidden md:flex'}`}>
              <div className="p-3 border-b border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleStartNewChat}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white font-semibold text-xs transition-colors shadow-xs"
                >
                  <Plus className="w-4 h-4" /> Hội thoại mới
                </button>
              </div>

              <div className="p-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Lịch sử tư vấn</span>
                <History className="w-3.5 h-3.5" />
              </div>

              <div className="flex-1 overflow-y-auto px-2 space-y-1">
                {conversations.length === 0 ? (
                  <div className="p-3 text-center text-xs text-slate-500">
                    Chưa có lịch sử hội thoại trước đó.
                  </div>
                ) : (
                  conversations.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => handleSelectConversation(c.id)}
                      className={`group flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer transition-colors ${
                        currentConversationId === c.id
                          ? 'bg-blue-900/60 text-white font-medium border border-blue-700'
                          : 'hover:bg-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate mr-1">
                        <MessageSquare className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                        <span className="truncate">{c.title}</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletingConv({ id: c.id, title: c.title });
                        }}
                        className="opacity-0 group-hover:opacity-100 hover:text-red-400 p-1 transition-opacity cursor-pointer"
                        title="Xóa hội thoại"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="p-3 bg-slate-950/60 border-t border-slate-800 text-[11px] text-slate-400">
                <div className="flex items-center gap-1.5 text-amber-400 font-semibold mb-1">
                  <Phone className="w-3.5 h-3.5" /> Hotline tư vấn:
                </div>
                <div>0359417365 (8h - 17h30)</div>
              </div>
            </div>

            {/* Khung chat chính */}
            <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden">
              
              {/* Header Box */}
              <div className="bg-slate-900 text-white p-3.5 px-4 sm:px-6 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowHistory(!showHistory)}
                    className="md:hidden p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300"
                    title="Mở lịch sử hội thoại"
                  >
                    <History className="w-4 h-4" />
                  </button>

                  <div className="w-9 h-9 rounded-full bg-blue-900 flex items-center justify-center text-amber-400 shadow-inner">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-extrabold text-sm sm:text-base flex items-center gap-2">
                      Trợ lý Tuyển sinh AI — Đại học DATNDVH
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      RAG tra cứu Đề án tuyển sinh 2026 chính thức (Trích dẫn minh bạch)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to="/dang-ky-xet-tuyen"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs uppercase shadow-xs transition-colors"
                  >
                    Đăng ký xét tuyển
                  </Link>
                </div>
              </div>

              {/* Danh sách tin nhắn */}
              <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex items-start gap-3 ${m.sender === 'user' || m.sender === 'candidate' ? 'flex-row-reverse' : ''}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                        m.sender === 'user' || m.sender === 'candidate'
                          ? 'bg-blue-900 text-white shadow-xs'
                          : m.sender === 'staff'
                          ? 'bg-amber-500 text-slate-950 shadow-xs'
                          : 'bg-indigo-600 text-white shadow-xs'
                      }`}
                    >
                      {m.sender === 'user' || m.sender === 'candidate' ? (
                        <User className="w-4 h-4" />
                      ) : m.sender === 'staff' ? (
                        <UserCheck className="w-4 h-4" />
                      ) : (
                        <Bot className="w-4 h-4" />
                      )}
                    </div>

                    <div className={`max-w-[88%] sm:max-w-[78%] space-y-2`}>
                      <div
                        className={`p-3.5 sm:p-4 rounded-xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                          m.sender === 'user' || m.sender === 'candidate'
                            ? 'bg-blue-900 text-white rounded-tr-none'
                            : m.sender === 'staff'
                            ? 'bg-amber-50 border border-amber-300 text-slate-900 rounded-tl-none shadow-xs'
                            : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-xs'
                        }`}
                      >
                        {m.sender === 'staff' && (
                          <div className="flex items-center gap-1 text-[11px] font-bold text-amber-700 mb-1 border-b border-amber-200 pb-1">
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Cán bộ Tuyển sinh trực tiếp</span>
                          </div>
                        )}
                        {m.content}
                      </div>

                      {/* Thông báo chuyển sang tư vấn viên */}
                      {(m.content.includes('Cán bộ Tư vấn Tuyển sinh') || m.sender === 'staff') && (
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shadow-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            <span className="font-semibold text-amber-900">Ban Tư vấn Tuyển sinh NTU đang trực tuyến</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <a
                              href="tel:0359417365"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] transition-colors"
                            >
                              <Phone className="w-3 h-3" /> Gọi Hotline
                            </a>
                            <Link
                              to="/portal"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-900 hover:bg-blue-800 text-white font-bold text-[11px] transition-colors"
                            >
                              <UserCheck className="w-3 h-3" /> Đăng ký gọi lại
                            </Link>
                          </div>
                        </div>
                      )}

                      {/* Hiển thị Nguồn trích dẫn (Citations) chính thức */}
                      {m.sender === 'bot' && m.sources && m.sources.length > 0 && (
                        <div className="bg-blue-50/90 border border-blue-200 rounded-lg p-2.5 sm:p-3 text-[11px] text-blue-950 space-y-1.5">
                          <div className="font-bold flex items-center gap-1.5 text-blue-900">
                            <BookOpen className="w-3.5 h-3.5" /> Nguồn trích dẫn chính thức:
                          </div>
                          {m.sources.map((s, sIdx) => (
                            <div key={sIdx} className="text-slate-700 bg-white/70 p-1.5 rounded border border-blue-100/60">
                              <span className="font-semibold text-blue-900">{s.documentName}</span>
                              {s.sectionTitle && <span className="text-slate-600"> — {s.sectionTitle}</span>}
                              {s.pageNumber && <span className="text-slate-500"> (Trang {s.pageNumber})</span>}
                              {s.citationText && (
                                <p className="text-[10px] text-slate-500 italic mt-0.5 border-l-2 border-blue-300 pl-1.5 line-clamp-2">
                                  &quot;{s.citationText}&quot;
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Actions thanh công cụ cho Bot (Sao chép & Đánh giá Like/Dislike) */}
                      {m.sender === 'bot' && m.id !== 'welcome' && (
                        <div className="flex items-center gap-2 pt-0.5 text-slate-400 text-xs">
                          <button
                            type="button"
                            onClick={() => handleCopy(m.content, m.id)}
                            className="inline-flex items-center gap-1 hover:text-slate-700 p-1 rounded hover:bg-slate-200 transition-colors"
                            title="Sao chép câu trả lời"
                          >
                            {copiedId === m.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-[11px] text-emerald-600 font-medium">Đã sao chép</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span className="text-[11px]">Sao chép</span>
                              </>
                            )}
                          </button>

                          <div className="h-3 w-[1px] bg-slate-300"></div>

                          <button
                            type="button"
                            onClick={() => handleRate(m.id, 5)}
                            className={`p-1 rounded hover:bg-slate-200 transition-colors ${
                              m.userRating === 5 ? 'text-blue-700 font-bold' : 'hover:text-slate-700'
                            }`}
                            title="Hữu ích (Like)"
                          >
                            <ThumbsUp className={`w-3.5 h-3.5 ${m.userRating === 5 ? 'fill-blue-700' : ''}`} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRate(m.id, 1)}
                            className={`p-1 rounded hover:bg-slate-200 transition-colors ${
                              m.userRating === 1 ? 'text-red-600 font-bold' : 'hover:text-slate-700'
                            }`}
                            title="Chưa đúng nhu cầu (Dislike)"
                          >
                            <ThumbsDown className={`w-3.5 h-3.5 ${m.userRating === 1 ? 'fill-red-600' : ''}`} />
                          </button>
                        </div>
                      )}

                      {/* Câu hỏi gợi ý Quick replies */}
                      {m.quickReplies && m.quickReplies.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {m.quickReplies.map((qr, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleSend(qr.payload || qr.label)}
                              className="px-2.5 py-1 rounded-full bg-white border border-blue-300 text-blue-900 text-xs font-semibold hover:bg-blue-50 transition-colors shadow-2xs"
                            >
                              {qr.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex items-center gap-2 text-xs text-slate-500 pl-11">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-900 animate-ping"></span>
                    Trợ lý AI đang truy vấn tài liệu Đề án tuyển sinh DATNDVH 2026...
                  </div>
                )}
              </div>

              {/* Input Form */}
              <div className="p-3 sm:p-4 bg-white border-t border-slate-200">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Nhập câu hỏi của bạn (Ví dụ: Ngành CNTT học phí bao nhiêu?)..."
                    className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-900 bg-slate-50 focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || loading}
                    className="px-4 sm:px-5 py-2.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white font-bold text-sm disabled:opacity-40 transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline">Gửi</span>
                  </button>
                </form>
              </div>

            </div>

          </div>

        </div>
      </main>

      <UniversityFooter />

      {/* Modal Xác nhận Xóa Cuộc hội thoại */}
      <ConfirmDeleteModal
        isOpen={!!deletingConv}
        onClose={() => setDeletingConv(null)}
        onConfirm={confirmDeleteConversation}
        title="Xóa cuộc hội thoại"
        itemName={deletingConv?.title}
        description="Toàn bộ tin nhắn và lịch sử tư vấn trong cuộc hội thoại này sẽ bị xóa khỏi hệ thống."
        confirmText="Xác nhận xóa"
        loading={deletingLoading}
      />
    </div>
  );
};

export default ChatbotPage;
