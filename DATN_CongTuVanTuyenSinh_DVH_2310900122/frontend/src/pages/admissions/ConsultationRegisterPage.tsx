import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  FileText, 
  Send, 
  CheckCircle, 
  Phone, 
  Mail, 
  MapPin, 
  GraduationCap, 
  Sparkles,
  HelpCircle,
  AlertCircle,
  Home,
  CreditCard,
  Award,
  BookOpen
} from 'lucide-react';
import { UniversityHeader } from '../../components/layout/UniversityHeader';
import { UniversityFooter } from '../../components/layout/UniversityFooter';
import { apiService } from '../../services/api';
import { Program, AdmissionMethod } from '../../types';

export const ConsultationRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [methods, setMethods] = useState<AdmissionMethod[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Form states
  const [candidateName, setCandidateName] = useState('');
  const [candidatePhone, setCandidatePhone] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [identityCard, setIdentityCard] = useState('');
  const [highSchool, setHighSchool] = useState('');
  const [province, setProvince] = useState('');
  const [academicScore, setAcademicScore] = useState('');
  const [interestedProgramId, setInterestedProgramId] = useState<number | 'other'>(1);
  const [customProgramName, setCustomProgramName] = useState('');
  const [interestedMethodId, setInterestedMethodId] = useState<number | undefined>();
  const [notes, setNotes] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const [programsData, methodsData] = await Promise.all([
          apiService.getPrograms(),
          apiService.getAdmissionMethods()
        ]);
        setPrograms(programsData || []);
        setMethods(methodsData || []);
        if (programsData && programsData.length > 0) {
          setInterestedProgramId(programsData[0].id);
        }
        if (methodsData && methodsData.length > 0) {
          setInterestedMethodId(methodsData[0].id);
        }
      } catch (err) {
        console.error('Lỗi tải dữ liệu đăng ký:', err);
      }
    }
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!candidateName.trim()) {
      setErrorMsg('Vui lòng nhập Họ và tên thí sinh.');
      return;
    }
    if (!candidatePhone.trim()) {
      setErrorMsg('Vui lòng nhập Số điện thoại liên hệ.');
      return;
    }
    if (interestedProgramId === 'other' && !customProgramName.trim()) {
      setErrorMsg('Vui lòng nhập tên Ngành học bạn muốn đăng ký!');
      return;
    }

    setSubmitting(true);
    try {
      let finalProgramId: number | undefined = undefined;
      let noteContent = notes.trim();

      if (interestedProgramId === 'other') {
        noteContent = `[Nguyện vọng ngành tự chọn: ${customProgramName.trim()}] ${noteContent}`.trim();
      } else {
        finalProgramId = Number(interestedProgramId);
      }

      if (identityCard.trim()) {
        noteContent = `[CCCD: ${identityCard.trim()}] ${noteContent}`.trim();
      }

      if (academicScore.trim()) {
        noteContent = `[Điểm xét tuyển ước tính: ${academicScore.trim()} điểm] ${noteContent}`.trim();
      }

      const response = await apiService.submitConsultation({
        candidateName: candidateName.trim(),
        candidatePhone: candidatePhone.trim(),
        candidateEmail: candidateEmail.trim() || undefined,
        highSchool: highSchool.trim() || undefined,
        province: province.trim() || undefined,
        interestedProgramId: finalProgramId,
        interestedMethodId: interestedMethodId ? Number(interestedMethodId) : undefined,
        notes: noteContent || undefined
      });

      if (response.success) {
        const resolvedProgName = interestedProgramId === 'other' 
          ? customProgramName.trim() 
          : (programs.find(p => p.id === Number(interestedProgramId))?.name || 'Công nghệ thông tin');

        sessionStorage.setItem('lastConsultation', JSON.stringify({
          candidateName,
          candidatePhone,
          programName: resolvedProgName,
          requestId: response.data?.requestId || 'DATN-2026'
        }));
        navigate('/cam-on');
      } else {
        setErrorMsg(response.message || 'Đăng ký không thành công. Vui lòng thử lại.');
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Có lỗi xảy ra khi gửi hồ sơ. Vui lòng kiểm tra lại kết nối.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <UniversityHeader />

      <main className="flex-1 py-10 lg:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          
          {/* Nút quay lại trang chủ */}
          <div className="mb-6 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-[#102f4d] hover:bg-slate-100 font-bold text-xs shadow-2xs transition-colors"
            >
              <Home className="w-4 h-4 text-[#102f4d]" />
              <span>Quay lại Trang chủ</span>
            </Link>

            <Link
              to="/portal"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#102f4d] hover:underline"
            >
              <span>Xem hồ sơ đã nộp của tôi &rarr;</span>
            </Link>
          </div>

          {/* Tiêu đề trang */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#102f4d] text-xs font-bold uppercase mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Tuyển sinh Đại học Chính quy năm 2026
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              ĐĂNG KÝ XÉT TUYỂN & TƯ VẤN TRỰC TUYẾN
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-xl mx-auto">
              Trường Đại học DATNDVH cam kết tiếp nhận và phản hồi kết quả xét học bạ, tư vấn ngành học cho thí sinh trong vòng <strong>24 giờ</strong>.
            </p>
          </div>

          {/* Khung Form đăng ký */}
          <div className="bg-white rounded-xl shadow-md border border-slate-200 p-6 sm:p-10">
            {errorMsg && (
              <div className="mb-6 p-4 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Phần 1: Thông tin cá nhân thí sinh */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#102f4d]"></span> 1. Thông tin cá nhân thí sinh
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Họ và tên thí sinh <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={candidateName}
                      onChange={(e) => setCandidateName(e.target.value)}
                      placeholder="Ví dụ: Nguyễn Văn An"
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d] focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Số điện thoại liên hệ <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={candidatePhone}
                      onChange={(e) => setCandidatePhone(e.target.value)}
                      placeholder="Ví dụ: 0987654321"
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d] focus:border-transparent font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Địa chỉ Email
                    </label>
                    <input
                      type="email"
                      value={candidateEmail}
                      onChange={(e) => setCandidateEmail(e.target.value)}
                      placeholder="Ví dụ: thi_sinh@gmail.com"
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d] focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Số CMND / CCCD
                    </label>
                    <input
                      type="text"
                      value={identityCard}
                      onChange={(e) => setIdentityCard(e.target.value)}
                      placeholder="Ví dụ: 001208012345"
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d] focus:border-transparent font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Tỉnh / Thành phố thường trú
                    </label>
                    <input
                      type="text"
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      placeholder="Ví dụ: Hà Nội, Hải Dương, Bắc Ninh..."
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d] focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Trường THPT đang học / đã tốt nghiệp
                    </label>
                    <input
                      type="text"
                      value={highSchool}
                      onChange={(e) => setHighSchool(e.target.value)}
                      placeholder="Ví dụ: THPT Quang Trung, Hà Đông"
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d] focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Phần 2: Nguyện vọng ngành học & Phương thức */}
              <div className="pt-2">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> 2. Nguyện vọng ngành học & Điểm xét tuyển
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">
                      Ngành đăng ký xét tuyển <span className="text-rose-600">*</span>
                    </label>
                    <select
                      value={interestedProgramId}
                      onChange={(e) => {
                        const val = e.target.value === 'other' ? 'other' : Number(e.target.value);
                        setInterestedProgramId(val);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d] bg-white font-medium"
                    >
                      {programs.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (Mã ngành: {p.code})
                        </option>
                      ))}
                      <option value="other">✨ Khác (Tự nhập ngành bạn muốn đăng ký)</option>
                    </select>
                  </div>

                  {/* Tự nhập ngành khác */}
                  {interestedProgramId === 'other' && (
                    <div className="sm:col-span-2 p-3.5 bg-amber-50 border border-amber-200 rounded-lg space-y-1">
                      <label className="block font-bold text-amber-900 text-xs">
                        Nhập tên ngành bạn muốn đăng ký <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={customProgramName}
                        onChange={(e) => setCustomProgramName(e.target.value)}
                        placeholder="Ví dụ: Kỹ thuật Y sinh, Sư phạm Tiếng Anh, Quan hệ quốc tế..."
                        className="w-full px-3.5 py-2.5 rounded-md border border-amber-300 bg-white text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-medium"
                      />
                      <p className="text-[11px] text-amber-700">
                        Nhà trường sẽ liên hệ trực tiếp để tư vấn định hướng môn học và chỉ tiêu cho ngành bạn lựa chọn.
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Phương thức xét tuyển ưu tiên <span className="text-rose-600">*</span>
                    </label>
                    <select
                      value={interestedMethodId}
                      onChange={(e) => setInterestedMethodId(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d] bg-white font-medium"
                    >
                      {methods.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.code} - {m.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Điểm thi / Điểm học bạ ước tính (nếu có)
                    </label>
                    <input
                      type="text"
                      value={academicScore}
                      onChange={(e) => setAcademicScore(e.target.value)}
                      placeholder="Ví dụ: Học bạ 3 kỳ: 23.5 điểm, hoặc Điểm thi: 21.0"
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">
                      Câu hỏi cần giải đáp hoặc nguyện vọng học bổng
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Em muốn hỏi về chính sách học bổng 50%, ký túc xá và thời hạn nộp học bạ đợt 1..."
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                    />
                  </div>
                </div>
              </div>

              {/* Cam kết phản hồi 24h */}
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 text-xs text-blue-950 flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Cam kết phản hồi trong 24 giờ:</strong> Sau khi gửi form, hồ sơ sẽ được phân công trực tiếp tới Cán bộ tuyển sinh Đại học DATNDVH để tư vấn chi tiết về điểm chuẩn, học bổng và quy trình nhập học.
                </div>
              </div>

              {/* Nút gửi */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-bold text-xs transition-colors"
                >
                  <Home className="w-4 h-4 text-[#102f4d]" />
                  Quay lại Trang chủ
                </Link>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-10 py-3.5 rounded-md bg-[#102f4d] hover:bg-[#0c243b] text-white font-bold text-xs uppercase tracking-wider shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? 'Đang gửi hồ sơ...' : 'Gửi hồ sơ đăng ký xét tuyển'}
                  <Send className="w-4 h-4" />
                </button>
              </div>

            </form>
          </div>

        </div>
      </main>

      <UniversityFooter />
    </div>
  );
};

export default ConsultationRegisterPage;
