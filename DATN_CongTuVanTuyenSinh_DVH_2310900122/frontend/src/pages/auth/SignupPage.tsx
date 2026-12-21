import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  KeyRound,
  UserPlus,
  Compass,
  Check
} from 'lucide-react';
import { AuthLayout } from '../../layout/AuthLayout';
import { apiService } from '../../services/api';

const MAJORS = [
  'Công nghệ Thông tin',
  'Trí tuệ Nhân tạo & DS',
  'Kỹ thuật Phần mềm',
  'Kinh tế số & TMĐT'
];

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedMajor, setSelectedMajor] = useState(MAJORS[0]);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const criteria = {
    length: formData.password.length >= 8,
    hasLetter: /[A-Za-z]/.test(formData.password),
    hasNumber: /[0-9]/.test(formData.password)
  };
  const strengthScore = Object.values(criteria).filter(Boolean).length;
  const barColors = ['bg-slate-200 dark:bg-slate-800', 'bg-rose-500', 'bg-amber-500', 'bg-emerald-500'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim()) {
      setErrorMsg('Vui lòng nhập họ và tên thí sinh.');
      return;
    }
    if (!criteria.length || !criteria.hasLetter || !criteria.hasNumber) {
      setErrorMsg('Mật khẩu cần tối thiểu 8 ký tự gồm cả chữ cái và chữ số.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('Mật khẩu xác nhận không trùng khớp.');
      return;
    }
    if (!agreeTerms) {
      setErrorMsg('Vui lòng đồng ý với Quy chế tuyển sinh và cam kết bảo vệ dữ liệu cá nhân.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const data = await apiService.signup({
        companyName: selectedMajor,
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        phone: formData.phone.trim() || undefined
      });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/portal');
    } catch (error: any) {
      const serverMessage = error.response?.data?.message;
      if (serverMessage) {
        setErrorMsg(serverMessage);
      } else if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        setErrorMsg('Máy chủ phản hồi quá thời gian. Vui lòng thử lại.');
      } else if (error.code === 'ERR_NETWORK') {
        setErrorMsg('Không thể kết nối đến máy chủ.');
      } else {
        setErrorMsg('Không thể tạo tài khoản. Vui lòng kiểm tra lại thông tin.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="w-full space-y-4"
      >
        {/* Thanh chuyển tab Đăng Nhập / Đăng Ký Xét Tuyển */}
        <div className="p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-1">
          <Link
            to="/login"
            className="py-2 px-3 text-center text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg transition-colors inline-flex items-center justify-center gap-1.5"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Đăng Nhập</span>
          </Link>
          <span className="py-2 px-3 text-center text-xs font-bold text-[#102f4d] dark:text-amber-300 bg-white dark:bg-slate-800 rounded-lg shadow-xs inline-flex items-center justify-center gap-1.5">
            <UserPlus className="w-3.5 h-3.5" />
            <span>Đăng Ký Xét Tuyển</span>
          </span>
        </div>

        {/* Thẻ Đăng Ký (giữ nguyên text cũ) */}
        <div className="auth-card rounded-2xl border-t-2 border-t-[#bd9457] p-6 sm:p-7 space-y-4">
          <div className="text-center space-y-1.5">
            <div className="w-11 h-11 rounded-xl bg-[#102f4d] text-amber-300 flex items-center justify-center mx-auto shadow-md">
              <UserPlus className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Tạo Hồ Sơ Thí Sinh 2026
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Mở khóa tra cứu kết quả xét tuyển, đăng ký tư vấn & lưu hội thoại AI
            </p>
          </div>

          <AnimatePresence>
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 font-medium flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Ngành dự kiến xét tuyển */}
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                <Compass className="w-3.5 h-3.5 text-amber-500" />
                <span>NGÀNH DỰ KIẾN XÉT TUYỂN:</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {MAJORS.map((major) => {
                  const active = selectedMajor === major;
                  return (
                    <button
                      key={major}
                      type="button"
                      onClick={() => setSelectedMajor(major)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold text-left border transition-all flex items-center justify-between gap-1.5 cursor-pointer ${
                        active
                          ? 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-400 text-[#102f4d] dark:text-amber-200'
                          : 'bg-slate-50/70 dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      <span className="truncate">{major}</span>
                      {active && <Check className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                HỌ VÀ TÊN THÍ SINH <span className="text-rose-500">*</span>
              </label>
              <div className="relative group">
                <User className="w-4 h-4 absolute left-3.5 top-3 text-slate-400 group-focus-within:text-[#102f4d] dark:group-focus-within:text-amber-300 transition-colors pointer-events-none" />
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn An"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-[#bd9457] focus:ring-4 focus:ring-[#bd9457]/15 transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  EMAIL ĐĂNG KÝ <span className="text-rose-500">*</span>
                </label>
                <div className="relative group">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400 group-focus-within:text-[#102f4d] dark:group-focus-within:text-amber-300 transition-colors pointer-events-none" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="thi_sinh@gmail.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50/70 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-[#bd9457] focus:ring-4 focus:ring-[#bd9457]/15 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  SỐ ĐIỆN THOẠI
                </label>
                <div className="relative group">
                  <Phone className="w-4 h-4 absolute left-3 top-3 text-slate-400 group-focus-within:text-[#102f4d] dark:group-focus-within:text-amber-300 transition-colors pointer-events-none" />
                  <input
                    type="tel"
                    placeholder="0912 345 678"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50/70 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-[#bd9457] focus:ring-4 focus:ring-[#bd9457]/15 transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                MẬT KHẨU ĐĂNG NHẬP <span className="text-rose-500">*</span>
              </label>
              <div className="relative group">
                <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400 group-focus-within:text-[#102f4d] dark:group-focus-within:text-amber-300 transition-colors pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  placeholder="Tối thiểu 8 ký tự (chữ và số)"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50/70 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-[#bd9457] focus:ring-4 focus:ring-[#bd9457]/15 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 cursor-pointer"
                  title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {formData.password && (
                <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                  {[1, 2, 3].map((step) => (
                    <div
                      key={step}
                      className={`h-1 rounded-full transition-colors ${
                        strengthScore >= step ? barColors[strengthScore] : barColors[0]
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                XÁC NHẬN LẠI MẬT KHẨU <span className="text-rose-500">*</span>
              </label>
              <div className="relative group">
                <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400 group-focus-within:text-[#102f4d] dark:group-focus-within:text-amber-300 transition-colors pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  placeholder="Nhập lại chính xác mật khẩu"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-[#bd9457] focus:ring-4 focus:ring-[#bd9457]/15 transition-all"
                />
              </div>
              {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                <p className="text-[11px] font-medium text-rose-500">Mật khẩu xác nhận chưa khớp</p>
              )}
            </div>

            <label className="flex items-start gap-2 pt-0.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded border-slate-300 dark:border-slate-700 text-[#102f4d] cursor-pointer"
              />
              <span className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Tôi cam đoan thông tin trên là chính xác và đồng ý với{' '}
                <Link to="/dieu-khoan-su-dung" className="text-[#102f4d] dark:text-amber-300 font-semibold hover:underline">
                  Quy chế tuyển sinh
                </Link>{' '}
                cùng cam kết bảo vệ dữ liệu cá nhân theo{' '}
                <Link to="/chinh-sach-bao-mat" className="text-[#102f4d] dark:text-amber-300 font-semibold hover:underline">
                  Nghị định 13/2023/NĐ-CP
                </Link>.
              </span>
            </label>

            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.985 }}
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-[#102f4d] hover:bg-[#194775] text-white font-bold text-sm shadow-lg shadow-[#102f4d]/20 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer transition-all"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Hoàn Tất Đăng Ký Hồ Sơ</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </form>
        </div>

        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          Đã có hồ sơ thí sinh?{' '}
          <Link to="/login" className="font-bold text-[#102f4d] dark:text-amber-300 hover:underline inline-flex items-center gap-1">
            <span>Đăng nhập ngay</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </p>
      </motion.div>
    </AuthLayout>
  );
};
