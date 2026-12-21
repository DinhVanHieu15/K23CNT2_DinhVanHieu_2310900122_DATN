import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, CheckCircle2, ChevronRight, ShieldAlert } from 'lucide-react';
import { UniversityHeader } from '../../components/layout/UniversityHeader';
import { UniversityFooter } from '../../components/layout/UniversityFooter';

export const TermsOfServicePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <UniversityHeader />

      <div className="bg-slate-100 border-b border-slate-200 py-3">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 flex items-center gap-2 text-xs text-slate-500">
          <Link to="/" className="hover:text-blue-900">Trang chủ</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-800 font-medium">Điều khoản sử dụng</span>
        </div>
      </div>

      <main className="flex-1 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-8">
          <article className="bg-white rounded-xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-6">
            <div className="border-b border-slate-200 pb-4">
              <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-blue-900 font-bold text-xs uppercase mb-2">
                Quy định & Thỏa thuận
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                ĐIỀU KHOẢN SỬ DỤNG DỊCH VỤ TƯ VẤN TUYỂN SINH
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Chào mừng bạn đến với Cổng tuyển sinh trực tuyến Trường Đại học DATNDVH
              </p>
            </div>

            <section className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <h2 className="text-base font-bold text-slate-900">1. Chấp thuận các điều khoản</h2>
              <p>
                Bằng việc truy cập, tra cứu thông tin hoặc gửi biểu mẫu đăng ký xét tuyển trực tuyến tại website UniAd AI, bạn xác nhận đã đọc, hiểu và đồng ý tuân thủ các quy định và điều khoản được nêu dưới đây.
              </p>
            </section>

            <section className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <h2 className="text-base font-bold text-slate-900">2. Độ chính xác của thông tin thí sinh cung cấp</h2>
              <p>
                Thí sinh và phụ huynh cam kết cung cấp các thông tin liên hệ (họ tên, số điện thoại, điểm học bạ, trường THPT) chính xác và trung thực. Nhà trường sử dụng các thông tin này làm căn cứ liên hệ và xét tuyển sớm theo đúng Đề án tuyển sinh Đại học chính quy năm 2026.
              </p>
            </section>

            <section className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <h2 className="text-base font-bold text-slate-900">3. Phạm vi hỗ trợ của Chatbot AI</h2>
              <p>
                Trợ lý ảo AI hoạt động theo cơ chế RAG (Retrieval-Augmented Generation), tổng hợp câu trả lời dựa trên văn bản chính thức của trường. Câu trả lời của AI luôn đi kèm tài liệu trích dẫn nguồn (tên đề án, điều khoản, trang quy định). Để đảm bảo quyền lợi tối cao, trong trường hợp quy định pháp lý thay đổi, kết luận chính thức của Hội đồng Tuyển sinh Nhà trường sẽ là quyết định cuối cùng.
              </p>
            </section>

            <section className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <h2 className="text-base font-bold text-slate-900">4. Quyền sở hữu trí tuệ</h2>
              <p>
                Toàn bộ nội dung, logo, hình ảnh, tài liệu đề án tuyển sinh và công nghệ chatbot trên hệ thống UniAd AI thuộc quyền sở hữu của Trường Đại học DATNDVH. Mọi hành vi sao chép nhằm mục đích trục lợi cá nhân mà không có sự đồng ý bằng văn bản của nhà trường đều bị nghiêm cấm.
              </p>
            </section>
          </article>
        </div>
      </main>

      <UniversityFooter />
    </div>
  );
};
