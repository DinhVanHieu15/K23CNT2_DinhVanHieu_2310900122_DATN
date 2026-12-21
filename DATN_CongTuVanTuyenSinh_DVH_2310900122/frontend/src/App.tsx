import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { DashboardLayout } from './layout/DashboardLayout';
import WidgetPage from './pages/chatbot/WidgetPage';
import { LandingPage } from './pages/home/HomePage';
import { LoginPage } from './pages/auth/LoginPage';
import { LogoutPage } from './pages/auth/LogoutPage';
import { SignupPage } from './pages/auth/SignupPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';

import { AboutPage } from './pages/home/AboutPage';
import { ContactPage } from './pages/home/ContactPage';
import { AdmissionsPage } from './pages/admissions/AdmissionsPage';
import { ConsultationRegisterPage } from './pages/admissions/ConsultationRegisterPage';
import { TuitionScholarshipPage } from './pages/admissions/TuitionScholarshipPage';
import { ThankYouPage } from './pages/admissions/ThankYouPage';
import { ProgramsPage } from './pages/programs/ProgramsPage';
import { ProgramDetailPage } from './pages/programs/ProgramDetailPage';
import { NewsPage } from './pages/news-faq/NewsPage';
import { NewsDetailPage } from './pages/news-faq/NewsDetailPage';
import { FaqPage } from './pages/news-faq/FaqPage';
import { ChatbotPage } from './pages/chatbot/ChatbotPage';
import { UserPortalPage } from './pages/portal/UserPortalPage';
import { UserProfilePage } from './pages/portal/UserProfilePage';
import { PrivacyPolicyPage } from './pages/legal/PrivacyPolicyPage';
import { TermsOfServicePage } from './pages/legal/TermsOfServicePage';
import { NotFoundPage } from './pages/common/NotFoundPage';
import { AdmissionsManagementPage } from './pages/dashboard/AdmissionsManagementPage';
import { AccountManagementPage } from './pages/dashboard/AccountManagementPage';
import { OverviewDashboardPage } from './pages/dashboard/OverviewDashboardPage';
import { ProgramsFacultiesPage } from './pages/dashboard/ProgramsFacultiesPage';
import { AdmissionMethodsPage } from './pages/dashboard/AdmissionMethodsPage';
import { TuitionScholarshipsPage } from './pages/dashboard/TuitionScholarshipsPage';
import { RagDocumentsPage } from './pages/dashboard/RagDocumentsPage';
import { ChatbotConversationsPage } from './pages/dashboard/ChatbotConversationsPage';
import { NewsFaqPage } from './pages/dashboard/NewsFaqPage';
import { AnalyticsPage } from './pages/dashboard/AnalyticsPage';
import { AuditLogsPage } from './pages/dashboard/AuditLogsPage';
import { SystemSettingsPage } from './pages/dashboard/SystemSettingsPage';
import { LiveChatWidget } from './components/widget/LiveChatWidget';
import { UserProfile } from './types';

// Component Bảo vệ Route & Phân quyền nâng cao
const ProtectedRoute: React.FC<{ 
  children: React.ReactNode; 
  allowedRoles?: string[];
  adminOnly?: boolean;
}> = ({
  children,
  allowedRoles,
  adminOnly = false
}) => {
  const token = localStorage.getItem('token');
  const savedUser = localStorage.getItem('user');
  let user: UserProfile | null = null;

  try {
    user = savedUser ? (JSON.parse(savedUser) as UserProfile) : null;
  } catch {
    localStorage.removeItem('user');
  }

  // 1. Chưa đăng nhập -> Đẩy về trang Login
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  const isCandidateRole = user.role === 'user' || user.role === 'candidate';

  // 2. Nếu là tài khoản thí sinh cố truy cập vào phân vùng Dashboard Admin -> Đẩy về /portal
  if (isCandidateRole && !allowedRoles?.some((r) => r === 'user' || r === 'candidate')) {
    return <Navigate to="/portal" replace />;
  }

  // 3. Đưa Admin/Cán bộ tuyển sinh về trang quản lý hồ sơ tuyển sinh.
  if (!isCandidateRole && allowedRoles?.every((r) => r === 'user' || r === 'candidate')) {
    return <Navigate to="/dashboard/admissions" replace />;
  }

  // 4. Kiểm tra quyền Admin dành riêng cho các trang cấu hình hệ thống
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard/admissions" replace />;
  }

  return <>{children}</>;
};

const MotionEffects: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

    document.documentElement.classList.add('motion-ready');
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
    );

    const observeReveals = (root: ParentNode) => {
      root.querySelectorAll('[data-reveal]:not(.is-visible)').forEach((element) => {
        revealObserver.observe(element);
      });
    };

    observeReveals(document);
    const mutations = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) observeReveals(node);
        });
      });
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      revealObserver.disconnect();
      document.documentElement.classList.remove('motion-ready');
    };
  }, []);

  useEffect(() => {
    if (location.hash) return;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    window.scrollTo({ top: 0, behavior });
  }, [location.pathname, location.hash]);

  return null;
};

// Component con nằm bên trong BrowserRouter để sử dụng hook useLocation an toàn
const AppContent: React.FC = () => {
  const location = useLocation();

  return (
    <>
      <MotionEffects />
      <Routes>
        {/* Public University Admissions Pages */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/gioi-thieu" element={<AboutPage />} />
        <Route path="/tuyen-sinh" element={<AdmissionsPage />} />
        <Route path="/nganh-hoc" element={<ProgramsPage />} />
        <Route path="/nganh-hoc/:slug" element={<ProgramDetailPage />} />
        <Route path="/hoc-phi-hoc-bong" element={<TuitionScholarshipPage />} />
        <Route path="/tin-tuc" element={<NewsPage />} />
        <Route path="/tin-tuc/:slug" element={<NewsDetailPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/lien-he" element={<ContactPage />} />
        <Route path="/chinh-sach-bao-mat" element={<PrivacyPolicyPage />} />
        <Route path="/dieu-khoan-su-dung" element={<TermsOfServicePage />} />
        <Route path="/dang-ky-xet-tuyen" element={<ConsultationRegisterPage />} />
        <Route path="/cam-on" element={<ThankYouPage />} />
        <Route path="/chat" element={<ChatbotPage />} />
        <Route path="/widget" element={<WidgetPage />} />

        {/* Auth Pages */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/logout" element={<LogoutPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forget-password" element={<ForgotPasswordPage />} />

        {/* Dashboard Main Redirect */}
        <Route path="/dashboard" element={<Navigate to="/dashboard/overview" replace />} />
        <Route path="/dashboard/inbox" element={<Navigate to="/dashboard/admissions" replace />} />

        {/* ========================================== */}
        {/* PHÂN VÙNG 1: DÀNH RIÊNG CHO USER PORTAL    */}
        {/* ========================================== */}
        <Route
          path="/portal"
          element={
            <ProtectedRoute allowedRoles={['user', 'candidate']}>
              <UserPortalPage key={location.pathname} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/billing"
          element={
            <ProtectedRoute allowedRoles={['user', 'candidate']}>
              <UserPortalPage key={location.pathname} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/billing/report"
          element={
            <ProtectedRoute allowedRoles={['user', 'candidate']}>
              <UserPortalPage key={location.pathname} />
            </ProtectedRoute>
          }
        />

        {/* ========================================== */}
        {/* PHÂN VÙNG 2: 13 MODULE ADMIN DASHBOARD     */}
        {/* ========================================== */}
        {/* 1. Tổng quan */}
        <Route
          path="/dashboard/overview"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff_admissions', 'editor', 'agent', 'supervisor']}>
              <DashboardLayout><OverviewDashboardPage /></DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* 2. Quản lý tài khoản */}
        <Route
          path="/dashboard/accounts"
          element={
            <ProtectedRoute allowedRoles={['admin']} adminOnly>
              <DashboardLayout><AccountManagementPage /></DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* 3. Hồ sơ tuyển sinh & 9. Yêu cầu tư vấn */}
        <Route
          path="/dashboard/admissions"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff_admissions', 'agent', 'supervisor']}>
              <DashboardLayout><AdmissionsManagementPage /></DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/consultations"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff_admissions', 'agent', 'supervisor']}>
              <DashboardLayout><AdmissionsManagementPage /></DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* 4. Khoa và ngành học */}
        <Route
          path="/dashboard/programs"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff_admissions', 'agent', 'supervisor']}>
              <DashboardLayout><ProgramsFacultiesPage /></DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* 5. Phương thức tuyển sinh */}
        <Route
          path="/dashboard/methods"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff_admissions', 'agent', 'supervisor']}>
              <DashboardLayout><AdmissionMethodsPage /></DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* 6. Học phí và học bổng */}
        <Route
          path="/dashboard/tuition-scholarships"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff_admissions', 'agent', 'supervisor']}>
              <DashboardLayout><TuitionScholarshipsPage /></DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* 7. Quản lý tài liệu AI / RAG */}
        <Route
          path="/dashboard/rag-documents"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff_admissions', 'agent', 'supervisor']}>
              <DashboardLayout><RagDocumentsPage /></DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* 8. Hội thoại chatbot */}
        <Route
          path="/dashboard/conversations"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff_admissions', 'agent', 'supervisor']}>
              <DashboardLayout><ChatbotConversationsPage /></DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* 10. Tin tức và FAQ */}
        <Route
          path="/dashboard/news-faq"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff_admissions', 'editor']}>
              <DashboardLayout><NewsFaqPage /></DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* 11. Phân tích và báo cáo */}
        <Route
          path="/dashboard/analytics"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff_admissions', 'agent', 'supervisor']}>
              <DashboardLayout><AnalyticsPage /></DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* 12. Nhật ký hệ thống */}
        <Route
          path="/dashboard/audit-logs"
          element={
            <ProtectedRoute allowedRoles={['admin']} adminOnly>
              <DashboardLayout><AuditLogsPage /></DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* 13. Phân quyền và cài đặt */}
        <Route
          path="/dashboard/settings"
          element={
            <ProtectedRoute allowedRoles={['admin']} adminOnly>
              <DashboardLayout><SystemSettingsPage /></DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route path="/pricing" element={<Navigate to="/hoc-phi-hoc-bong" replace />} />
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute allowedRoles={['user', 'candidate', 'admin', 'agent', 'supervisor', 'staff_admissions', 'editor']}>
              <UserProfilePage />
            </ProtectedRoute>
          } 
        />

        {/* Custom 404 Page (Audit Criteria #1) */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      {/* Floating Admissions AI Chat Widget on public pages */}
      {!location.pathname.startsWith('/dashboard') && 
       location.pathname !== '/chat' && 
       location.pathname !== '/widget' && (
        <LiveChatWidget />
      )}
    </>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
