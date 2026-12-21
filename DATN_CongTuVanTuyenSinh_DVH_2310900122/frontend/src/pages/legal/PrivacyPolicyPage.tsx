import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Eye, FileText, ChevronRight } from 'lucide-react';
import { UniversityHeader } from '../../components/layout/UniversityHeader';
import { UniversityFooter } from '../../components/layout/UniversityFooter';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <UniversityHeader />

      <div className="bg-slate-100 border-b border-slate-200 py-3">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 flex items-center gap-2 text-xs text-slate-500">
          <Link to="/" className="hover:text-blue-900">Trang chủ</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-800 font-medium">Chính sách bảo mật thông tin</span>
        </div>
      </div>

      <main className="flex-1 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-8">
          <article className="bg-white rounded-xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-6">
            <div className="border-b border-slate-200 pb-4">
              <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-blue-900 font-bold text-xs uppercase mb-2">
                Bảo vệ dữ liệu người dùng
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                CHÍNH SÁCH QUYỀN RIÊNG TƯ & BẢO VỆ DỮ LIỆU
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Áp dụng cho Cổng tư vấn tuyển sinh trực tuyến UniAd AI — Trường Đại học DATNDVH (Cập nhật năm 2026)
              </p>
            </div>

            <section className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <h2 className="text-base font-bold text-slate-900">1. Mục đích thu thập thông tin</h2>
              <p>
                Trường Đại học DATNDVH cam kết tôn trọng và bảo mật quyền riêng tư của mọi thí sinh, phụ huynh và người dùng khi truy cập Cổng thông tin Tuyển sinh UniAd AI. Các thông tin được thu thập nhằm mục đích:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-slate-600">
                <li>Tiếp nhận, xử lý và phản hồi yêu cầu tư vấn xét tuyển trực tuyến của thí sinh.</li>
                <li>Cung cấp kết quả xét tuyển sớm, thông báo học bổng và lịch trình nhập học.</li>
                <li>Cải thiện độ chính xác của Trợ lý AI và chất lượng phục vụ của cán bộ tư vấn tuyển sinh.</li>
              </ul>
            </section>

            <section className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <h2 className="text-base font-bold text-slate-900">2. Phạm vi thông tin thu thập</h2>
              <p>
                Hệ thống chỉ thu thập các trường thông tin cần thiết phục vụ cho công tác xét tuyển đại học:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-slate-600">
                <li>Thông tin cá nhân: Họ và tên, số điện thoại, địa chỉ email, trường THPT, tỉnh/thành phố.</li>
                <li>Thông tin nguyện vọng: Ngành đăng ký xét tuyển, phương thức xét tuyển, điểm thi hoặc điểm học bạ dự kiến.</li>
                <li>Lịch sử tin nhắn trao đổi với Trợ lý AI (nhằm trích xuất thông tin tư vấn chính xác và hỗ trợ tra cứu lại).</li>
              </ul>
            </section>

            <section className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <h2 className="text-base font-bold text-slate-900">3. Bảo mật và Lưu trữ dữ liệu</h2>
              <p>
                Dữ liệu tài khoản và thông tin cá nhân của người dùng được bảo vệ bằng các tiêu chuẩn an ninh mạng hiện đại:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-slate-600">
                <li>Mật khẩu được mã hóa một chiều bằng thuật toán <strong>Argon2id</strong> (tiêu chuẩn khuyến nghị của OWASP).</li>
                <li>Phiên đăng nhập được xác thực thông qua <strong>JSON Web Token (JWT)</strong> có thời hạn an toàn và cơ chế thu hồi phiên.</li>
                <li>Tuyệt đối KHÔNG chia sẻ, buôn bán hoặc chuyển giao dữ liệu cá nhân của thí sinh cho bất kỳ bên thứ ba nào vì mục đích thương mại.</li>
              </ul>
            </section>

            <section className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <h2 className="text-base font-bold text-slate-900">4. Quyền của thí sinh và người dùng</h2>
              <p>
                Thí sinh có toàn quyền kiểm tra, cập nhật hoặc yêu cầu xóa bỏ hồ sơ đăng ký tư vấn và lịch sử trò chuyện bất kỳ lúc nào thông qua Cổng thí sinh (User Portal) hoặc liên hệ trực tiếp với Ban Tuyển sinh qua email: <strong>hieudinhvan464@gmail.com</strong>.
              </p>
            </section>
          </article>
        </div>
      </main>

      <UniversityFooter />
    </div>
  );
};
