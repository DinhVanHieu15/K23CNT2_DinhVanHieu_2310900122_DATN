import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Send, 
  CheckCircle2, 
  Sparkles,
  Building,
  GraduationCap
} from 'lucide-react';
import { UniversityHeader } from '../../components/layout/UniversityHeader';
import { UniversityFooter } from '../../components/layout/UniversityFooter';
import { apiService } from '../../services/api';

export const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    subject: 'Tư vấn tuyển sinh Đại học 2026',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      setErrorMsg('Vui lòng nhập họ tên và số điện thoại liên hệ.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    try {
      await apiService.submitConsultation({
        candidateName: formData.name,
        candidatePhone: formData.phone,
        candidateEmail: formData.email,
        notes: `[Liên hệ trực tiếp]: ${formData.subject} - ${formData.message}`
      });
      setSubmitted(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Có lỗi xảy ra, vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <UniversityHeader />

      {/* Hero */}
      <section className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 text-center">
          <div className="inline-block px-3 py-1 rounded-full bg-blue-900/60 border border-blue-700 text-amber-300 text-xs font-bold uppercase mb-2">
            Hỗ trợ thí sinh 24/7
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            LIÊN HỆ & ĐỊA ĐIỂM TIẾP NHẬN HỒ SƠ
          </h1>
          <p className="text-sm text-slate-300 mt-2 max-w-2xl mx-auto">
            Hội đồng Tuyển sinh Trường Đại học DATNDVH luôn sẵn sàng đồng hành, tư vấn hướng nghiệp và hỗ trợ thủ tục nộp hồ sơ cho thí sinh và phụ huynh.
          </p>
        </div>
      </section>

      <main className="flex-1 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            
            {/* Cột trái: Thông tin địa điểm & Giờ làm việc */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs">
                <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <Building className="w-5 h-5 text-blue-900" /> Văn phòng Tuyển sinh
                </h2>

                <div className="space-y-5 text-xs sm:text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-slate-900 font-bold mb-0.5">Địa chỉ trụ sở chính:</strong>
                      <span className="text-slate-600 leading-relaxed">
                        Khu đô thị Đại học, Quận Nam Từ Liêm, Thành phố Hà Nội, Việt Nam.
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-slate-900 font-bold mb-0.5">Điện thoại / Hotline tuyển sinh:</strong>
                      <span className="text-slate-600 block">Tổng đài: <strong>0359417365</strong></span>
                      <span className="text-slate-600 block">Hotline xét tuyển sớm: <strong>0359417365</strong></span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-slate-900 font-bold mb-0.5">Hộp thư điện tử:</strong>
                      <span className="text-slate-600">hieudinhvan464@gmail.com</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-slate-900 font-bold mb-0.5">Thời gian làm việc tiếp nhận hồ sơ:</strong>
                      <span className="text-slate-600 block">Thứ 2 — Thứ 6: 08:00 - 17:30</span>
                      <span className="text-slate-600 block">Thứ 7: 08:00 - 12:00</span>
                      <span className="text-slate-500 text-xs mt-1 block">*(Trợ lý AI và Cổng đăng ký trực tuyến mở 24/7)*</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Box chỉ đường / Google Maps Placeholder */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-rose-500" /> Sơ đồ vị trí khuôn viên trường
                  </span>
                  <span className="text-[11px] text-blue-900 font-semibold">Chỉ đường Google Maps</span>
                </div>
                <div className="h-64 bg-slate-100 flex flex-col items-center justify-center p-6 text-center">
                  <MapPin className="w-10 h-10 text-slate-400 mb-2 animate-bounce" />
                  <p className="text-xs font-bold text-slate-700">Trường Đại học DATNDVH</p>
                  <p className="text-[11px] text-slate-500 max-w-xs mt-1">
                    Khu đô thị Đại học, Nam Từ Liêm, Hà Nội (Cách ga tàu điện Metro 500m)
                  </p>
                  <a
                    href="https://maps.google.com"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 px-3.5 py-1.5 rounded-md bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs"
                  >
                    Mở ứng dụng Bản đồ
                  </a>
                </div>
              </div>
            </div>

            {/* Cột phải: Form gửi thư liên hệ trực tiếp */}
            <div className="lg:col-span-7">
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-10 shadow-xs">
                <div className="border-b border-slate-200 pb-5 mb-6">
                  <h2 className="text-xl font-bold text-slate-900">Gửi tin nhắn cho Ban Tuyển sinh</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Nếu bạn có câu hỏi đặc thù cần Ban Giám hiệu hoặc Phòng Đào tạo giải đáp, hãy gửi thông điệp tại đây.
                  </p>
                </div>

                {submitted ? (
                  <div className="py-12 text-center space-y-4">
                    <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                    <h3 className="text-lg font-bold text-slate-900">Gửi thông tin liên hệ thành công!</h3>
                    <p className="text-xs text-slate-600 max-w-md mx-auto">
                      Cảm ơn bạn đã liên hệ với Trường Đại học DATNDVH. Cán bộ tuyển sinh sẽ phản hồi bạn qua số điện thoại hoặc email trong vòng 24 giờ.
                    </p>
                    <button
                      onClick={() => setSubmitted(false)}
                      className="px-4 py-2 bg-blue-900 text-white rounded-md text-xs font-bold hover:bg-blue-800"
                    >
                      Gửi tin nhắn khác
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {errorMsg && (
                      <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                        {errorMsg}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Họ và tên thí sinh / phụ huynh <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Ví dụ: Nguyễn Văn A"
                          className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-900 focus:outline-hidden"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Số điện thoại liên hệ <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="Ví dụ: 0912 345 678"
                          className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-900 focus:outline-hidden"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Địa chỉ Email nhận phản hồi
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="Ví dụ: email@gmail.com"
                        className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-900 focus:outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Chủ đề cần tư vấn
                      </label>
                      <input
                        type="text"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-900 focus:outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Nội dung thắc mắc hoặc câu hỏi
                      </label>
                      <textarea
                        rows={4}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Nhập nội dung bạn cần hỗ trợ chi tiết..."
                        className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-900 focus:outline-hidden"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full sm:w-auto px-6 py-3 rounded-md bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                      >
                        <Send className="w-4 h-4" /> {submitting ? 'Đang gửi...' : 'Gửi liên hệ ngay'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

          </div>
        </div>
      </main>

      <UniversityFooter />
    </div>
  );
};
