import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  KeyRound,
  UserPlus,
  GraduationCap,
  ShieldCheck,
  X
} from 'lucide-react';
import { AuthLayout } from '../../layout/AuthLayout';
import { apiService } from '../../services/api';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(() => {
    const searchParams = new URLSearchParams(window.location.search);
    return searchParams.get('session') === 'expired'
      ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
      : '';
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const data = await apiService.login(email.trim(), password);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      if (data.user?.role === 'user' || data.user?.role === 'candidate') {
        window.location.href = '/portal';
      } else {
        window.location.href = '/dashboard/admissions';
      }
    } catch (error: any) {
      const serverMessage = error.response?.data?.message || error.response?.data?.error;
      setErrorMsg(serverMessage || 'Email hoặc mật khẩu không chính xác.');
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
          <span className="py-2 px-3 text-center text-xs font-bold text-[#102f4d] dark:text-amber-300 bg-white dark:bg-slate-800 rounded-lg shadow-xs inline-flex items-center justify-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5" />
            <span>Đăng Nhập</span>
          </span>
          <Link
            to="/signup"
            className="py-2 px-3 text-center text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg transition-colors inline-flex items-center justify-center gap-1.5"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Đăng Ký Xét Tuyển</span>
          </Link>
        </div>

        {/* Thẻ Đăng Nhập (giữ nguyên text cũ) */}
        <div className="auth-card rounded-2xl border-t-2 border-t-[#bd9457] p-6 sm:p-8 space-y-5">
          <div className="text-center space-y-2">
            <div className="w-11 h-11 rounded-xl bg-[#102f4d] text-amber-300 flex items-center justify-center mx-auto shadow-md">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Đăng Nhập Cổng Tuyển Sinh
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tra cứu hồ sơ & tư vấn xét tuyển Đại học DATNDVH 2026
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

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                ĐỊA CHỈ EMAIL <span className="text-rose-500">*</span>
              </label>
              <div className="relative group">
                <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-400 group-focus-within:text-[#102f4d] dark:group-focus-within:text-amber-300 transition-colors pointer-events-none" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="admin@datndvh.edu.vn hoặc thisinh@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-9 py-2.5 bg-slate-50/70 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-[#bd9457] focus:ring-4 focus:ring-[#bd9457]/15 transition-all"
                />
                {email && (
                  <button
                    type="button"
                    onClick={() => setEmail('')}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 cursor-pointer"
                    title="Xóa email"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  MẬT KHẨU <span className="text-rose-500">*</span>
                </label>
                <Link
                  to="/forget-password"
                  className="text-xs font-semibold text-[#102f4d] dark:text-amber-300 hover:underline"
                >
                  Quên mật khẩu?
                </Link>
              </div>
              <div className="relative group">
                <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400 group-focus-within:text-[#102f4d] dark:group-focus-within:text-amber-300 transition-colors pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
            </div>

            <div className="flex items-center justify-between text-xs pt-0.5">
              <label className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-[#102f4d] cursor-pointer"
                />
                <span>Duy trì đăng nhập</span>
              </label>

              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                Bảo vệ bởi Argon2id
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
                  <span>Xác Nhận Đăng Nhập</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </form>
        </div>

        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          Thí sinh chưa có tài khoản?{' '}
          <Link to="/signup" className="font-bold text-[#102f4d] dark:text-amber-300 hover:underline inline-flex items-center gap-1">
            <span>Đăng ký xét tuyển trực tuyến ngay</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </p>
      </motion.div>
    </AuthLayout>
  );
};
