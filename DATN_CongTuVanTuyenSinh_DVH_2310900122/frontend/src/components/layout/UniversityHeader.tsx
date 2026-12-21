import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  GraduationCap,
  Phone,
  Menu,
  X,
  FileText,
  User,
  ChevronRight
} from 'lucide-react';

export const UniversityHeader: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const token = localStorage.getItem('token');

  const navLinks = [
    { label: 'Trang chủ', path: '/' },
    { label: 'Giới thiệu', path: '/gioi-thieu' },
    { label: 'Tuyển sinh', path: '/tuyen-sinh' },
    { label: 'Ngành đào tạo', path: '/nganh-hoc' },
    { label: 'Học phí', path: '/hoc-phi-hoc-bong' },
    { label: 'Tin tức', path: '/tin-tuc' },
    { label: 'FAQ', path: '/faq' },
    { label: 'Liên hệ', path: '/lien-he' },
    { label: 'Chatbot AI', path: '/chat', highlight: true }
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs">
      {/* Top utility bar */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4 sm:px-6 border-b border-slate-800">
        <div className="max-w-[1360px] mx-auto flex justify-between items-center gap-4">
          <div className="flex items-center gap-5 min-w-0">
            <span className="font-medium text-amber-400 truncate">
              Cổng thông tin Tuyển sinh Đại học Chính quy 2026
            </span>
            <a
              href="tel:0359417365"
              className="hidden md:inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Phone className="w-3 h-3 text-emerald-400" />
              <span>Hotline:</span>
              <strong className="text-white">0359417365</strong>
            </a>
          </div>

          <div className="flex items-center gap-3.5 whitespace-nowrap shrink-0">
            <Link to="/tuyen-sinh" className="hover:text-white transition-colors hidden sm:inline">
              Phương thức xét tuyển
            </Link>
            <span className="text-slate-600 hidden sm:inline">|</span>
            {token ? (
              <Link to="/portal" className="inline-flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 font-medium">
                <User className="w-3.5 h-3.5" />
                <span>Cổng Thí sinh</span>
              </Link>
            ) : (
              <Link to="/login" className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
                <User className="w-3.5 h-3.5" />
                <span>Đăng nhập</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-10 h-10 rounded-xl bg-[#102f4d] text-white flex items-center justify-center shadow-sm group-hover:bg-[#194775] transition-colors shrink-0">
            <GraduationCap className="w-5 h-5 text-amber-400" />
          </div>
          <div className="whitespace-nowrap leading-tight">
            <div className="font-black text-base text-slate-900 tracking-tight">
              ĐẠI HỌC <span className="text-[#102f4d]">DATNDVH</span>
            </div>
            <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
              UniAd AI • Tuyển sinh 2026
            </div>
          </div>
        </Link>

        {/* Desktop Nav Items */}
        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
          {navLinks.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`px-2.5 xl:px-3 py-1.5 text-[13px] font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 relative ${
                  item.highlight
                    ? active
                      ? 'text-white bg-[#102f4d] shadow-xs'
                      : 'text-indigo-700 bg-indigo-50/90 border border-indigo-200/80 hover:bg-indigo-100/80'
                    : active
                    ? 'text-[#102f4d] bg-blue-50/90 font-bold'
                    : 'text-slate-700 hover:text-[#102f4d] hover:bg-slate-100/80'
                }`}
              >
                {item.label}
                {active && !item.highlight && (
                  <span className="absolute bottom-0.5 left-2.5 right-2.5 h-0.5 bg-[#102f4d] rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* CTA + Mobile Button */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/dang-ky-xet-tuyen"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#102f4d] hover:bg-[#194775] text-white text-[13px] font-bold shadow-sm transition-all whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>Đăng ký xét tuyển</span>
          </Link>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:text-[#102f4d] hover:bg-slate-100 focus:outline-hidden cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-2 shadow-xl">
          <div className="space-y-1">
            {navLinks.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold ${
                  isActive(item.path)
                    ? 'bg-blue-50 text-[#102f4d] font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{item.label}</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <Link
              to="/dang-ky-xet-tuyen"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-2.5 rounded-lg bg-[#102f4d] text-white font-bold text-sm shadow-sm"
            >
              Đăng ký xét tuyển 2026
            </Link>
            <a
              href="tel:0359417365"
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-slate-200 text-slate-700 font-medium text-sm hover:bg-slate-50"
            >
              <Phone className="w-4 h-4 text-emerald-600" /> Hotline: 0359417365
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
