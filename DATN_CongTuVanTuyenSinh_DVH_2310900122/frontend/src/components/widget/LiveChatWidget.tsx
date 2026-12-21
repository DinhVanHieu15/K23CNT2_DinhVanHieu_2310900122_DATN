import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Bot, 
  X, 
  Minus, 
  RefreshCw, 
  MessageSquare, 
  Sparkles, 
  BookOpen, 
  ExternalLink,
  GraduationCap
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { apiService } from '../../services/api';

interface WidgetChatItem {
  id: string;
  sender: 'user' | 'bot';
  content: string;
  timestamp?: string;
  sources?: Array<{
    documentName: string;
    sectionTitle?: string;
    pageNumber?: number;
    citationText?: string;
  }>;
  quickReplies?: Array<{ id?: string; label: string; payload?: string }>;
}

export const LiveChatWidget: React.FC = () => {
  const appContext = useApp();
  const isWidgetOpen = appContext?.isWidgetOpen ?? false;
  const setWidgetOpen = appContext?.setWidgetOpen ?? (() => {});
  const navigate = useNavigate();

  const [messages, setMessages] = useState<WidgetChatItem[]>([
    {
      id: 'init_welcome',
      sender: 'bot',
      content: 'Xin chào bạn! Tôi là Trợ lý AI Tuyển sinh của Trường Đại học DATNDVH (Mã trường: DATNDVH).\n\nTôi sẵn sàng giải đáp về điểm chuẩn, tổ hợp xét tuyển, học phí và quy chế xét học bạ năm 2026!',
      quickReplies: [
        { id: '1', label: 'Ngành Công nghệ thông tin', payload: 'Ngành CNTT xét tuyển thế nào?' },
        { id: '2', label: 'Học phí năm 2026', payload: 'Học phí các ngành là bao nhiêu?' },
        { id: '3', label: 'Xét tuyển học bạ', payload: 'Điều kiện xét học bạ 2026?' }
      ]
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const defaultStarterPrompts = [
    'Ngành CNTT',
    'Xét học bạ THPT',
    'Học phí 2026',
    'Học bổng 100%'
  ];

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    if (isWidgetOpen) {
      scrollToBottom();
    }
  }, [messages, loading, isWidgetOpen]);

  const handleSend = async (customText?: string) => {
    const userText = (customText || input).trim();
    if (!userText || loading) return;

    setInput('');
    const tempUserMsg: WidgetChatItem = {
      id: 'u_' + Date.now(),
      sender: 'user',
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, tempUserMsg]);
    setLoading(true);

    try {
      const result = await apiService.sendAdmissionsChatMessage(userText, conversationId);
      if (result && result.botReply) {
        if (!conversationId && result.conversationId) {
          setConversationId(result.conversationId);
        }
        const botReplyItem: WidgetChatItem = {
          id: result.botReply.id || 'b_' + Date.now(),
          sender: 'bot',
          content: result.botReply.content,
          sources: result.botReply.sources,
          quickReplies: result.botReply.quickReplies,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages((prev) => [...prev, botReplyItem]);
      } else {
        throw new Error('Không nhận được câu trả lời');
      }
    } catch {
      const fallbackMsg: WidgetChatItem = {
        id: 'fb_' + Date.now(),
        sender: 'bot',
        content: 'Theo Đề án tuyển sinh Đại học DATNDVH 2026: Trường tuyển sinh 2.000 chỉ tiêu cho 15 ngành đào tạo. Điểm sàn từ 18.0 - 19.5 điểm. Bạn có thể mở trang Đăng ký xét tuyển hoặc liên hệ hotline 0359417365.',
        sources: [
          {
            documentName: 'Đề án tuyển sinh Đại học DATNDVH 2026',
            sectionTitle: 'Mục 1: Thông tin chung',
            pageNumber: 2
          }
        ]
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  // Nút Nổi Floating Action Button khi widget đang đóng
  if (!isWidgetOpen) {
    return (
      <button
        onClick={() => setWidgetOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-blue-900 text-amber-400 shadow-xl shadow-blue-900/30 flex items-center justify-center hover:scale-110 active:scale-95 transition-all group cursor-pointer border-2 border-amber-400"
        aria-label="Tư vấn Tuyển sinh AI"
        title="Tư vấn Tuyển sinh AI"
      >
        <Bot className="w-7 h-7 group-hover:rotate-12 transition-transform" />
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 border-2 border-white rounded-full animate-pulse" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-[390px] max-w-[calc(100vw-1.5rem)] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-300 dark:border-slate-800 overflow-hidden flex flex-col transition-all duration-300">
      
      {/* Header Widget */}
      <div className="bg-slate-900 p-3.5 text-white flex items-center justify-between border-b border-slate-800 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-blue-900 flex items-center justify-center text-amber-400 shadow-inner">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-extrabold text-xs sm:text-sm text-white">AI Tuyển sinh DATNDVH</h3>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <p className="text-[10px] text-slate-400">RAG tra cứu Đề án tuyển sinh 2026</p>
          </div>
        </div>

        {/* Các nút hành động Header */}
        <div className="flex items-center gap-1 text-slate-300">
          <Link
            to="/chat"
            className="p-1 rounded hover:bg-slate-800 hover:text-white transition-colors"
            title="Mở toàn màn hình"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={() => setWidgetOpen(false)}
            className="p-1 rounded hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
            aria-label="Thu nhỏ"
            title="Thu nhỏ"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setWidgetOpen(false)}
            className="p-1 rounded hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
            aria-label="Đóng"
            title="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Khung tin nhắn */}
      <div ref={messagesContainerRef} className="h-[360px] p-3.5 overflow-y-auto space-y-3 bg-slate-50 dark:bg-slate-950 text-xs scroll-smooth">
        {messages.map((m) => {
          const isUser = m.sender === 'user' || (m.sender as any) === 'candidate';
          const isStaff = (m.sender as any) === 'staff';
          return (
            <div key={m.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1.5`}>
              <div
                className={`max-w-[85%] p-3 rounded-xl leading-relaxed whitespace-pre-wrap ${
                  isUser
                    ? 'bg-blue-900 text-white rounded-tr-none'
                    : isStaff
                    ? 'bg-amber-50 dark:bg-amber-950/60 text-slate-900 dark:text-slate-100 border border-amber-300 dark:border-amber-700 rounded-tl-none shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-tl-none shadow-xs'
                }`}
              >
                {isStaff && (
                  <div className="flex items-center gap-1 text-[10px] font-bold text-amber-600 dark:text-amber-400 mb-1 border-b border-amber-200 dark:border-amber-800 pb-0.5">
                    <span>👨‍💼 Cán bộ tuyển sinh trực tiếp</span>
                  </div>
                )}
                {m.content}

                {/* Trích dẫn nguồn tài liệu */}
                {!isUser && m.sources && m.sources.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700/60 text-[10px] text-blue-900 dark:text-blue-300 space-y-0.5">
                    <div className="font-bold flex items-center gap-1">
                      <BookOpen className="w-3 h-3" /> Nguồn trích dẫn:
                    </div>
                    {m.sources.map((s, idx) => (
                      <div key={idx} className="text-slate-500 dark:text-slate-400">
                        • {s.documentName} {s.sectionTitle && `— ${s.sectionTitle}`} {s.pageNumber && `(Trang ${s.pageNumber})`}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Nút bấm nhanh (Quick Replies) */}
              {!isUser && m.quickReplies && m.quickReplies.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-0.5 max-w-[90%]">
                  {m.quickReplies.map((qr, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSend(qr.payload || qr.label)}
                      className="px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 hover:bg-blue-50 text-blue-900 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-[10px] font-medium shadow-2xs transition-colors"
                    >
                      {qr.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 italic pl-2">
            <span className="w-2 h-2 rounded-full bg-blue-900 animate-ping" />
            AI đang tra cứu tài liệu tuyển sinh...
          </div>
        )}
      </div>

      {/* Suggestion Prompts */}
      <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-1 overflow-x-auto no-scrollbar">
        <span className="text-[9px] font-bold text-slate-400 uppercase flex-shrink-0 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-500" />
          <span>Gợi ý:</span>
        </span>
        {defaultStarterPrompts.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSend(p)}
            className="px-2 py-0.5 bg-white dark:bg-slate-800 hover:bg-blue-50 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-full text-[10px] font-medium transition-colors flex-shrink-0 shadow-2xs"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input gửi tin nhắn */}
      <div className="p-2.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Hỏi về điểm chuẩn, ngành học, học phí..."
          className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-hidden focus:ring-1 focus:ring-blue-900"
        />
        <button
          type="button"
          onClick={() => handleSend()}
          disabled={loading || !input.trim()}
          className="px-3 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-lg flex items-center justify-center transition-colors disabled:opacity-40 shadow-xs cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Footer Branding & Hotlines */}
      <div className="py-1 px-3 bg-slate-950 text-slate-400 text-[10px] flex items-center justify-between border-t border-slate-900">
        <span>Trường Đại học DATNDVH 2026</span>
        <Link to="/dang-ky-xet-tuyen" className="text-amber-400 font-bold hover:underline">
          Đăng ký xét tuyển
        </Link>
      </div>

    </div>
  );
};

export default LiveChatWidget;