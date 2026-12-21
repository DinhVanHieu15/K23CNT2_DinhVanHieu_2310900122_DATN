import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  GraduationCap, 
  MessageSquare, 
  FileText, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw,
  Star,
  Layers,
  ArrowUpRight,
  ShieldAlert,
  Server
} from 'lucide-react';
import { apiService } from '../../services/api';

export const OverviewDashboardPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.getAdminOverviewDetailed();
      setData(res);
    } catch (err: any) {
      console.error('Lỗi khi tải thống kê tổng quan:', err);
      setError('Không thể kết nối đến máy chủ API hoặc cơ sở dữ liệu MySQL.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] text-slate-500">
        <RefreshCw className="w-8 h-8 animate-spin text-indigo-600 mb-3" />
        <p className="text-sm font-medium">Đang tải dữ liệu tổng quan thời gian thực từ MySQL...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8">
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-md flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <p className="text-sm font-medium">{error || 'Không có dữ liệu tổng quan.'}</p>
          </div>
          <button
            onClick={loadData}
            className="px-3 py-1.5 bg-rose-600 text-white text-xs font-semibold rounded-md hover:bg-rose-700 transition"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  const { consultations, users, chatbot, knowledgeBase, topPrograms, recentLogs } = data;

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#102f4d] dark:text-slate-100">
              Tổng quan Hệ thống Tuyển sinh & AI
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-semibold border border-emerald-200 dark:border-emerald-800">
              Dữ liệu trực tiếp (MySQL)
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Đại học DATNDVH — Niên khóa Tuyển sinh 2026. Báo cáo tình hình tiếp nhận hồ sơ & chatbot RAG.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={loadData}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 transition shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Làm mới</span>
          </button>

          <Link
            to="/dashboard/admissions"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#102f4d] hover:bg-slate-800 rounded-md transition shadow-xs"
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Xử lý Hồ sơ Thí sinh</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Tổng hồ sơ tư vấn */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-xs hover:shadow-md hover:border-blue-900/30 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Hồ sơ Đăng ký</span>
            <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#102f4d] dark:text-blue-400 flex items-center justify-center shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl sm:text-3xl font-black text-[#102f4d] dark:text-white tracking-tight">{consultations?.total || 0}</p>
            <div className="flex items-center gap-1.5 mt-2 text-[11px] flex-wrap">
              <span className="font-semibold text-amber-700 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-md border border-amber-200/60 dark:border-amber-900/60">
                {consultations?.pending || 0} chờ duyệt
              </span>
              <span className="font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md border border-emerald-200/60 dark:border-emerald-900/60">
                {consultations?.enrolled || 0} nhập học
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Chatbot AI Messages */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-xs hover:shadow-md hover:border-indigo-500/30 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Tương tác Chatbot</span>
            <div className="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-xs">
              <MessageSquare className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl sm:text-3xl font-black text-[#102f4d] dark:text-white tracking-tight">{chatbot?.totalMessages || 0}</p>
            <div className="flex items-center gap-2 mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-medium">{chatbot?.totalConversations || 0} hội thoại</span>
              <span>•</span>
              <span className="flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded-sm">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {chatbot?.averageRating || '5.0'} / 5.0
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Tài liệu RAG Knowledge Base */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-xs hover:shadow-md hover:border-purple-500/30 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Kho Tri thức RAG AI</span>
            <div className="w-9 h-9 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shadow-xs">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl sm:text-3xl font-black text-[#102f4d] dark:text-white tracking-tight">
              {knowledgeBase?.totalChunks || 0} <span className="text-xs font-normal text-slate-500">chunks</span>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 font-medium">
              {knowledgeBase?.indexedDocs || 0} / {knowledgeBase?.totalDocs || 0} đề án tuyển sinh đã index vector
            </p>
          </div>
        </div>

        {/* Card 4: Người dùng & Thí sinh */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-xs hover:shadow-md hover:border-emerald-500/30 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Tài khoản Hệ thống</span>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-xs">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl sm:text-3xl font-black text-[#102f4d] dark:text-white tracking-tight">{users?.total || 0}</p>
            <p className="text-[11px] text-emerald-600 font-medium mt-1">
              {users?.active || 0} tài khoản đang hoạt động (active)
            </p>
          </div>
        </div>
      </div>

      {/* Row 2: Tiến độ Ngành đào tạo & Trạng thái Tiếp nhận */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Col 1 & 2: Ngành học quan tâm nhất & Chỉ tiêu */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-sm font-bold text-[#102f4d] dark:text-slate-100">
                Chỉ tiêu & Số lượng Thí sinh Đăng ký theo Ngành (2026)
              </h2>
              <p className="text-[11px] text-slate-500">Dữ liệu thực tế từ bảng programs và consultation_requests</p>
            </div>
            <Link
              to="/dashboard/programs"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              Xem chi tiết <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="mt-4 space-y-4">
            {topPrograms && topPrograms.length > 0 ? (
              topPrograms.map((prog: any) => {
                const quota = Number(prog.quota) || 100;
                const applicantCount = Number(prog.applicant_count) || 0;
                const percent = Math.min(100, Math.round((applicantCount / quota) * 100));

                return (
                  <div key={prog.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {prog.name} <span className="text-slate-400 font-normal">({prog.code})</span>
                      </span>
                      <span className="font-bold text-[#102f4d] dark:text-indigo-300">
                        {applicantCount} hồ sơ <span className="font-normal text-slate-400">/ Chỉ tiêu {quota} ({percent}%)</span>
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#102f4d] dark:bg-indigo-600 rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(percent, 4)}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-400 py-4 text-center">Chưa có dữ liệu ngành học.</p>
            )}
          </div>
        </div>

        {/* Col 3: Phễu Trạng thái Tư vấn */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-sm font-bold text-[#102f4d] dark:text-slate-100">
                Phân loại Hồ sơ Tuyển sinh
              </h2>
              <p className="text-[11px] text-slate-500">Quy trình xử lý của ban tư vấn</p>
            </div>

            <div className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between p-2.5 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-xs">
                <span className="font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Chờ xử lý (Pending)
                </span>
                <span className="font-extrabold text-amber-800 dark:text-amber-300">{consultations?.pending || 0}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-md bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 text-xs">
                <span className="font-semibold text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5" /> Đang liên hệ (In Progress)
                </span>
                <span className="font-extrabold text-blue-800 dark:text-blue-300">{consultations?.in_progress || 0}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-md bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/60 text-xs">
                <span className="font-semibold text-indigo-800 dark:text-indigo-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Đã tư vấn (Contacted)
                </span>
                <span className="font-extrabold text-indigo-800 dark:text-indigo-300">{consultations?.contacted || 0}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-xs">
                <span className="font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5" /> Đã trúng tuyển (Enrolled)
                </span>
                <span className="font-extrabold text-emerald-800 dark:text-emerald-300">{consultations?.enrolled || 0}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Server className="w-3.5 h-3.5 text-emerald-500" /> MySQL Engine: Online
            </span>
            <span className="text-slate-400">Tự động đồng bộ</span>
          </div>
        </div>
      </div>

      {/* Row 3: Nhật ký kiểm toán gần nhất (Audit Trail) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-5 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#102f4d] dark:text-indigo-400" />
            <h2 className="text-sm font-bold text-[#102f4d] dark:text-slate-100">
              Nhật ký Vận hành Hệ thống Mới nhất (Audit Logs)
            </h2>
          </div>
          <Link
            to="/dashboard/audit-logs"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            Toàn bộ nhật ký <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
          {recentLogs && recentLogs.length > 0 ? (
            recentLogs.map((log: any) => (
              <div key={log.id} className="py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded font-bold uppercase tracking-wider text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {log.action}
                  </span>
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {log.details || `Thao tác trên ${log.entity}`}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Thực hiện bởi: <span className="font-medium text-slate-600 dark:text-slate-300">{log.user_name || 'Hệ thống'}</span>
                    </p>
                  </div>
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  {new Date(log.created_at).toLocaleString('vi-VN')}
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400 py-3 text-center">Chưa có nhật ký kiểm toán mới.</p>
          )}
        </div>
      </div>
    </div>
  );
};
