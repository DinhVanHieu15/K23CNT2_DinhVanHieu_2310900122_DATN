import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mail,
  Lock,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  RefreshCw,
  Eye,
  EyeOff
} from 'lucide-react';
import { AuthLayout } from '../../layout/AuthLayout';
import { apiService } from '../../services/api';

export const ForgotPasswordPage: React.FC = () => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [email, setEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [resendCooldown, setResendCooldown] = useState(60);

  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (step === 2 && resendCooldown > 0) {
      const timer = setInterval(() => {
        setResendCooldown((prev) => Math.max(0, prev - 1));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [step, resendCooldown]);

  const criteria = {
    length: newPassword.length >= 8,
    hasLetter: /[A-Za-z]/.test(newPassword),
    hasNumber: /[0-9]/.test(newPassword)
  };
  const strengthScore = Object.values(criteria).filter(Boolean).length;
  const barColors = ['bg-slate-200 dark:bg-slate-800', 'bg-rose-500', 'bg-amber-500', 'bg-emerald-500'];

  const handleSendEmailOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      await apiService.requestPasswordReset(email.trim());
      setStep(2);
      setResendCooldown(60);
      setTimeout(() => otpInputRefs.current[0]?.focus(), 200);
    } catch (error: any) {
      setErrorMsg(
        error.response?.data?.message ||
        'Không thể gửi mã xác thực. Vui lòng kiểm tra lại địa chỉ Email.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      const digits = value.replace(/\D/g, '').slice(0, 6).split('');
      const newDigits = [...otpDigits];
      digits.forEach((d, i) => {
        newDigits[i] = d;
      });
      setOtpDigits(newDigits);
      otpInputRefs.current[Math.min(digits.length, 5)]?.focus();
      return;
    }

    const cleanChar = value.replace(/\D/g, '');
    const newDigits = [...otpDigits];
    newDigits[index] = cleanChar;
    setOtpDigits(newDigits);

    if (cleanChar && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullOtp = otpDigits.join('');
    if (fullOtp.length !== 6) {
      setErrorMsg('Vui lòng nhập đủ 6 chữ số mã OTP.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const data = await apiService.verifyPasswordResetCode(email.trim(), fullOtp);
      setResetToken(data.resetToken);
      setStep(3);
    } catch (error: any) {
      setErrorMsg(error.response?.data?.message || 'Mã OTP không hợp lệ hoặc đã hết hạn.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!criteria.length || !criteria.hasLetter || !criteria.hasNumber) {
      setErrorMsg('Mật khẩu cần tối thiểu 8 ký tự gồm cả chữ cái và chữ số.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Mật khẩu xác nhận không trùng khớp.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      await apiService.resetPassword(email.trim(), resetToken, newPassword);
      setStep(4);
    } catch (error: any) {
      setErrorMsg(error.response?.data?.message || 'Không thể cập nhật mật khẩu mới.');
    } finally {
      setLoading(false);
    }
  };

  const stepLabels = ['Email nhận mã', 'Nhập mã OTP', 'Mật khẩu mới'];

  return (
    <AuthLayout>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="w-full space-y-5"
      >
        {/* Thanh tiến trình 3 bước */}
        <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs text-xs">
          {stepLabels.map((label, idx) => {
            const stepNum = idx + 1;
            const isDone = step > stepNum || step === 4;
            const isCurrent = step === stepNum;
            return (
              <React.Fragment key={label}>
                <div className="flex items-center gap-2">
                  <span
                    className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-[11px] font-bold transition-colors ${
                      isCurrent
                        ? 'bg-[#102f4d] text-white'
                        : isDone
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : stepNum}
                  </span>
                  <span
                    className={`font-semibold ${
                      isCurrent
                        ? 'text-slate-900 dark:text-white'
                        : isDone
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {label}
                  </span>
                </div>
                {idx < stepLabels.length - 1 && (
                  <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800 mx-2" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Thẻ Khôi Phục Mật Khẩu (giữ nguyên text cũ, bỏ SMS) */}
        <div className="auth-card rounded-2xl border-t-2 border-t-[#bd9457] p-6 sm:p-8 overflow-hidden">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="text-center space-y-2">
                  <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-500 flex items-center justify-center mx-auto">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                    Khôi Phục Mật Khẩu
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Nhập địa chỉ Gmail đã đăng ký để nhận mã xác thực một lần (OTP) thiết lập lại mật khẩu
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 font-medium flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleSendEmailOtp} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      ĐỊA CHỈ EMAIL ĐĂNG KÝ <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative group">
                      <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-400 group-focus-within:text-[#102f4d] dark:group-focus-within:text-amber-300 transition-colors pointer-events-none" />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="thisinh@gmail.com hoặc admin@datndvh.edu.vn"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-[#bd9457] focus:ring-4 focus:ring-[#bd9457]/15 transition-all"
                      />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200/80 dark:border-sky-900 text-xs text-sky-900 dark:text-sky-200 flex items-start gap-2.5 leading-relaxed">
                    <ShieldCheck className="w-4 h-4 text-[#102f4d] dark:text-sky-400 shrink-0 mt-0.5" />
                    <span>
                      Hệ thống tự động áp dụng cơ chế <strong>chống User Enumeration</strong>: Mã OTP 6 số sẽ chỉ được gửi nếu tài khoản thực sự tồn tại trong cơ sở dữ liệu trường.
                    </span>
                  </div>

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
                        <span>Gửi Mã Xác Nhận 6 Số</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </motion.button>
                </form>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="text-center space-y-1.5">
                  <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                    Nhập Mã Xác Thực OTP
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Mã 6 số đã được gửi tới <strong className="text-slate-800 dark:text-slate-200">{email}</strong>
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 font-medium flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleVerifyOtp} className="space-y-5">
                  <div className="flex justify-center items-center gap-2">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => {
                          otpInputRefs.current[idx] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className="auth-otp-input text-slate-900 dark:text-white"
                        autoFocus={idx === 0}
                      />
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <button
                      type="button"
                      onClick={() => {
                        setStep(1);
                        setErrorMsg('');
                      }}
                      className="hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Đổi Email khác
                    </button>

                    {resendCooldown > 0 ? (
                      <span>Gửi lại sau ({resendCooldown}s)</span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSendEmailOtp}
                        className="text-[#102f4d] dark:text-amber-300 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        Gửi lại mã OTP
                      </button>
                    )}
                  </div>

                  <motion.button
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.985 }}
                    type="submit"
                    disabled={loading || otpDigits.join('').length !== 6}
                    className="w-full py-3 px-4 rounded-xl bg-[#102f4d] hover:bg-[#194775] text-white font-bold text-sm shadow-lg shadow-[#102f4d]/20 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer transition-all"
                  >
                    {loading ? (
                      <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Xác Nhận Mã OTP</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </motion.button>
                </form>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="text-center space-y-1.5">
                  <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                    Thiết Lập Mật Khẩu Mới
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tạo mật khẩu mới tối thiểu 8 ký tự gồm cả chữ cái và chữ số
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 font-medium flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      MẬT KHẨU MỚI <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative group">
                      <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400 group-focus-within:text-[#102f4d] dark:group-focus-within:text-amber-300 transition-colors pointer-events-none" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="Tối thiểu 8 ký tự (chữ và số)"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full pl-10 pr-10 py-2.5 bg-slate-50/70 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-[#bd9457] focus:ring-4 focus:ring-[#bd9457]/15 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {newPassword && (
                      <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                        {[1, 2, 3].map((s) => (
                          <div
                            key={s}
                            className={`h-1 rounded-full transition-colors ${
                              strengthScore >= s ? barColors[strengthScore] : barColors[0]
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      XÁC NHẬN MẬT KHẨU MỚI <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative group">
                      <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400 group-focus-within:text-[#102f4d] dark:group-focus-within:text-amber-300 transition-colors pointer-events-none" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="Nhập lại chính xác mật khẩu mới"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-[#bd9457] focus:ring-4 focus:ring-[#bd9457]/15 transition-all"
                      />
                    </div>
                  </div>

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
                        <span>Hoàn Tất Cập Nhật Mật Khẩu</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </motion.button>
                </form>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-4 space-y-4"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-xl font-black text-slate-900 dark:text-white">
                    Khôi Phục Mật Khẩu Thành Công
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Mật khẩu mới đã được cập nhật an toàn. Bạn có thể đăng nhập ngay bây giờ.
                  </p>
                </div>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-[#102f4d] hover:bg-[#194775] text-white font-bold text-sm shadow-lg w-full transition-all"
                >
                  <span>Quay lại trang Đăng nhập</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {step !== 4 && (
          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 font-semibold hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay lại trang Đăng nhập</span>
            </Link>
          </p>
        )}
      </motion.div>
    </AuthLayout>
  );
};
