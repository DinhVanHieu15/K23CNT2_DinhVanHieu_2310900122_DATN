import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Sun, Moon, ArrowLeft, GraduationCap, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AuthShowcaseAnimation } from '../components/auth/AuthShowcaseAnimation';

interface Props {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export const AuthLayout: React.FC<Props> = ({ children, title, subtitle }) => {
  const { theme, toggleTheme } = useApp();

  return (
    <div className="auth-shell min-h-screen w-full flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors selection:bg-[#102f4d] selection:text-white">
      {/* Cột trái: Showcase tối giản & năng động dùng chung cho Login / Signup / Forgot Password */}
      <div className="auth-showcase hidden lg:flex lg:w-[44%] text-white p-10 xl:p-12 flex-col justify-between relative overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.14, 1], opacity: [0.12, 0.22, 0.12] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 -right-24 w-80 h-80 bg-amber-400 rounded-full blur-[110px] pointer-events-none"
        />
        <motion.div
          animate={{ scale: [1, 1.18, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          className="absolute -bottom-24 -left-24 w-80 h-80 bg-sky-400 rounded-full blur-[110px] pointer-events-none"
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <motion.div
              whileHover={{ rotate: 6, scale: 1.05 }}
              className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-lg"
            >
              <GraduationCap className="w-5 h-5 text-amber-300" />
            </motion.div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-base tracking-tight text-white">UniAd AI</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  2026
                </span>
              </div>
              <span className="text-[11px] text-sky-200/75 font-medium">Đại học DATNDVH • Mã: DATNDVH</span>
            </div>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-sky-100 bg-white/8 hover:bg-white/15 border border-white/12 transition-all hover:-translate-x-0.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Về trang chủ</span>
          </Link>
        </div>

        <AuthShowcaseAnimation />
      </div>

      {/* Cột phải: Nội dung form (giữ bố cục & text nguyên bản) */}
      <div className="auth-form-panel w-full lg:w-[56%] flex flex-col justify-between p-6 sm:p-8 lg:p-10 overflow-y-auto min-h-screen relative">
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="lg:hidden flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#102f4d] text-white flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5 text-amber-300" />
            </div>
            <div className="leading-tight">
              <span className="font-bold text-sm text-[#102f4d] dark:text-sky-300 block">UniAd AI</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Đại học DATNDVH</span>
            </div>
          </Link>

          <button
            onClick={toggleTheme}
            className="ml-auto p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs transition-all hover:scale-105 cursor-pointer"
            title="Đổi giao diện sáng / tối"
            type="button"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>
        </div>

        <div className="relative z-10 w-full max-w-[440px] mx-auto my-auto py-4">
          {title && (
            <div className="mb-5 text-center">
              <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {subtitle}
                </p>
              )}
            </div>
          )}

          {children}
        </div>

        <footer className="relative z-10 text-center text-[11px] text-slate-400 dark:text-slate-500 py-2 space-y-1">
          <p className="inline-flex items-center justify-center gap-1.5">
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>Hệ thống Tuyển sinh Số Đại học DATNDVH • Niên khóa 2026 - 2030</span>
          </p>
          <div className="flex items-center justify-center gap-2">
            <Link to="/chinh-sach-bao-mat" className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
              Chính sách Bảo mật
            </Link>
            <span>•</span>
            <Link to="/dieu-khoan-su-dung" className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
              Quy chế Tuyển sinh
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
};
