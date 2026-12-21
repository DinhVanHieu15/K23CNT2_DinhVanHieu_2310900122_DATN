import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard,
  Users, 
  GraduationCap, 
  BookOpen, 
  ListChecks, 
  Award, 
  Database, 
  MessageSquare, 
  PhoneCall, 
  Newspaper, 
  TrendingUp, 
  History, 
  Settings,
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  Sparkles,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme, toggleTheme, isAgentOnline, setIsAgentOnline, currentUser } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Đọc User mới nhất từ localStorage
  const displayedUser = (() => {
    try {
      const savedUserStr = localStorage.getItem('user');
      if (!savedUserStr) return currentUser;
      const savedUser = JSON.parse(savedUserStr);
      return savedUser || currentUser;
    } catch {
      return currentUser;
    }
  })();

  const role = displayedUser?.role || 'candidate';
  const isAdmin = role === 'admin';
  const isStaff = role === 'admin' || role === 'staff_admissions';
  const isEditor = role === 'admin' || role === 'editor';

  // 13 Navigation items với phân quyền chặt chẽ
  const allNavItems = [
    {
      group: 'Tổng quan & Tuyển sinh',
      items: [
        { label: 'Tổng quan', path: '/dashboard/overview', icon: LayoutDashboard, visible: true },
        { label: 'Quản lý tài khoản', path: '/dashboard/accounts', icon: Users, visible: isAdmin, badge: 'Admin' },
        { label: 'Hồ sơ tuyển sinh', path: '/dashboard/admissions', icon: GraduationCap, visible: isStaff },
        { label: 'Yêu cầu tư vấn', path: '/dashboard/consultations', icon: PhoneCall, visible: isStaff },
      ]
    },
    {
      group: 'Dữ liệu đào tạo & Đề án',
      items: [
        { label: 'Khoa & Ngành học', path: '/dashboard/programs', icon: BookOpen, visible: isStaff },
        { label: 'Phương thức tuyển sinh', path: '/dashboard/methods', icon: ListChecks, visible: isStaff },
        { label: 'Học phí & Học bổng', path: '/dashboard/tuition-scholarships', icon: Award, visible: isStaff },
        { label: 'Tài liệu AI / RAG', path: '/dashboard/rag-documents', icon: Database, visible: isStaff, badge: 'RAG' },
      ]
    },
    {
      group: 'Chatbot & Nội dung',
      items: [
        { label: 'Hội thoại Chatbot', path: '/dashboard/conversations', icon: MessageSquare, visible: isStaff },
        { label: 'Tin tức & FAQ', path: '/dashboard/news-faq', icon: Newspaper, visible: isEditor || isStaff },
        { label: 'Phân tích & Báo cáo', path: '/dashboard/analytics', icon: TrendingUp, visible: isStaff },
      ]
    },
    {
      group: 'Vận hành & Hệ thống',
      items: [
        { label: 'Nhật ký hệ thống', path: '/dashboard/audit-logs', icon: History, visible: isAdmin, badge: 'Audit' },
        { label: 'Phân quyền & Cài đặt', path: '/dashboard/settings', icon: Settings, visible: isAdmin },
      ]
    }
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100">
      {/* Sidebar Desktop: Nền trắng, viền mảnh, bo nhẹ 0-6px */}
      <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between hidden lg:flex z-20 shrink-0">
        <div className="flex flex-col h-full overflow-hidden">
          {/* Logo & Header */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 bg-white dark:bg-slate-900">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-md bg-[#102f4d] flex items-center justify-center text-amber-400 shadow-sm">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <h1 className="font-extrabold text-sm tracking-tight text-[#102f4d] dark:text-slate-100 flex items-center gap-1">
                  <span>UniAd</span>
                  <span className="text-indigo-600 dark:text-indigo-400">AI</span>
                  <span className="text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.2 rounded text-slate-600 dark:text-slate-300">Admin</span>
                </h1>
                <p className="text-[10px] text-slate-500 font-medium">Đại học DATNDVH 2026</p>
              </div>
            </Link>
          </div>

          {/* Navigation Links Scrollable Container */}
          <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4 text-xs font-medium scrollbar-thin">
            {allNavItems.map((group) => {
              const visibleItems = group.items.filter((item) => item.visible);
              if (visibleItems.length === 0) return null;

              return (
                <div key={group.group} className="space-y-1">
                  <p className="px-2.5 text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                    {group.group}
                  </p>
                  {visibleItems.map((item) => {
                    const isActive = location.pathname === item.path || (item.path !== '/dashboard/overview' && location.pathname.startsWith(item.path));
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={`flex items-center justify-between px-2.5 py-2 rounded-md transition-colors ${
                          isActive
                            ? 'bg-[#102f4d] text-white font-semibold shadow-xs'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-300' : 'text-slate-500'}`} />
                          <span className="truncate">{item.label}</span>
                        </div>

                        {item.badge ? (
                          <span
                            className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wide ${
                              isActive
                                ? 'bg-indigo-500/40 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {item.badge}
                          </span>
                        ) : isActive ? (
                          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
              );
            })}
          </nav>

          {/* Bottom Profile & Utilities */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5 shrink-0">
            {/* Status Indicator */}
            <div className="flex items-center justify-between px-2.5 py-1.5 rounded-md bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 text-xs">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isAgentOnline ? 'bg-emerald-500 ring-2 ring-emerald-200 dark:ring-emerald-950' : 'bg-slate-400'}`}></span>
                <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                  {isAgentOnline ? 'Tổng đài Trực tuyến' : 'Tạm dừng tiếp nhận'}
                </span>
              </div>
              <button
                onClick={() => setIsAgentOnline(!isAgentOnline)}
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded transition-colors ${
                  isAgentOnline
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                {isAgentOnline ? 'BẬT' : 'TẮT'}
              </button>
            </div>

            {/* User Info & Actions */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-md bg-[#102f4d] text-white flex items-center justify-center font-bold text-xs uppercase shrink-0">
                  {(displayedUser?.name || 'A')[0]}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">
                    {displayedUser?.name || 'Quản trị viên'}
                  </p>
                  <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium capitalize truncate flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 inline shrink-0" />
                    <span>{displayedUser?.role || 'admin'}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={toggleTheme}
                  className="p-1 rounded-md text-slate-500 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Giao diện Sáng/Tối"
                >
                  {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => navigate('/logout')}
                  className="p-1 rounded-md text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                  title="Đăng xuất"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-slate-950">
        {/* Desktop Header Topbar */}
        <header className="hidden lg:flex h-13 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 px-6 items-center justify-between shrink-0 z-10">
          <div className="flex items-center gap-2.5 text-xs">
            <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Phân hệ Quản trị Tuyển sinh Đại học DATNDVH
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-slate-500 dark:text-slate-400 font-medium">Hệ cơ sở dữ liệu MySQL 8.0</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Xem Cổng công khai</span>
            </Link>
            <div className="h-4 w-px bg-slate-200 dark:border-slate-800" />
            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-md text-slate-500 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Giao diện Sáng/Tối"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Mobile / Tablet Header Bar */}
        <header className="h-13 lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between shrink-0">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#102f4d] text-amber-400 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <span className="font-extrabold text-sm text-[#102f4d] dark:text-slate-100">UniAd AI Admin</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-md text-slate-600 dark:text-slate-300"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-md text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-4 space-y-3 z-30 shadow-lg max-h-[85vh] overflow-y-auto">
            {allNavItems.map((group) => {
              const visibleItems = group.items.filter((item) => item.visible);
              if (visibleItems.length === 0) return null;

              return (
                <div key={group.group} className="space-y-1">
                  <p className="text-[10px] uppercase font-bold text-slate-400 px-2">{group.group}</p>
                  {visibleItems.map((item) => {
                    const isActive = location.pathname === item.path || (item.path !== '/dashboard/overview' && location.pathname.startsWith(item.path));
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between p-2 rounded-md text-xs font-medium ${
                          isActive
                            ? 'bg-[#102f4d] text-white font-semibold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4" />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 font-bold">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              );
            })}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              <Link
                to="/logout"
                className="flex items-center gap-2 p-2 text-xs text-rose-500 font-semibold"
              >
                <LogOut className="w-4 h-4" />
                <span>Đăng xuất hệ thống</span>
              </Link>
            </div>
          </div>
        )}

        {/* Main Content Outlet with light gray background and subtle styling */}
        <main className="flex-1 overflow-y-auto relative">
          {children}
        </main>
      </div>
    </div>
  );
};
