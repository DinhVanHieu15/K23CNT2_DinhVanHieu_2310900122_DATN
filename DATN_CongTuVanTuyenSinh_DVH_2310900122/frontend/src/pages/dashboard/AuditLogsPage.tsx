import React, { useEffect, useState } from 'react';
import { 
  History, 
  Search, 
  ShieldAlert, 
  RefreshCw, 
  Filter, 
  User, 
  Calendar,
  Layers
} from 'lucide-react';
import { apiService } from '../../services/api';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [actionFilter, setActionFilter] = useState('all');

  const loadLogs = async (pageNum = 1) => {
    setLoading(true);
    try {
      const res = await apiService.getAuditLogs({ page: pageNum, limit: 20 });
      if (res && res.data) {
        setLogs(res.data);
        setPage(res.pagination?.page || 1);
        setTotalPages(res.pagination?.totalPages || 1);
        setTotalCount(res.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Lỗi khi tải nhật ký kiểm toán:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs(1);
  }, []);

  const filteredLogs = logs.filter((log) => {
    if (actionFilter === 'all') return true;
    return log.action?.toUpperCase() === actionFilter.toUpperCase();
  });

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#102f4d] dark:text-slate-100 flex items-center gap-2">
            <History className="w-6 h-6 text-indigo-600" />
            <span>Nhật Ký Kiểm Toán Hệ Thống (Audit Trail)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Ghi vết toàn bộ hành vi quản trị, thay đổi dữ liệu tuyển sinh, nạp tài liệu và cấu hình hệ thống (ISO/IEC 27001).
          </p>
        </div>

        <button
          onClick={() => loadLogs(page)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-50 transition shadow-xs self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Làm mới log</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Lọc theo hành động:</span>
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-2.5 py-1 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md"
          >
            <option value="all">Tất cả hành động</option>
            <option value="CREATE">CREATE (Thêm mới)</option>
            <option value="UPDATE">UPDATE (Chỉnh sửa)</option>
            <option value="DELETE">DELETE (Xóa bỏ)</option>
            <option value="UPLOAD">UPLOAD (Tải tệp)</option>
            <option value="REINDEX">REINDEX (Lập chỉ mục)</option>
            <option value="LOCK">LOCK (Khóa tài khoản)</option>
            <option value="UNLOCK">UNLOCK (Mở khóa)</option>
          </select>
        </div>

        <p className="text-xs text-slate-500 font-medium">
          Ghi nhận <span className="font-bold text-[#102f4d] dark:text-indigo-300">{totalCount}</span> sự kiện kiểm toán
        </p>
      </div>

      {/* Audit Logs Table */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 text-xs">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Đang truy xuất nhật ký từ MySQL...
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Hành động</th>
                  <th className="py-3 px-4">Đối tượng tác động</th>
                  <th className="py-3 px-4">Chi tiết nội dung</th>
                  <th className="py-3 px-4">Tài khoản thực hiện</th>
                  <th className="py-3 px-4">Địa chỉ IP</th>
                  <th className="py-3 px-4 text-right">Thời gian ghi nhận</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredLogs.length > 0 ? (
                  filteredLogs.map((log) => {
                    const action = (log.action || '').toUpperCase();
                    let badgeColor = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
                    if (action === 'CREATE' || action === 'UPLOAD') badgeColor = 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:border-emerald-800';
                    if (action === 'UPDATE' || action === 'UPDATE_ROLE' || action === 'REINDEX') badgeColor = 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/60 dark:border-blue-800';
                    if (action === 'DELETE' || action === 'LOCK') badgeColor = 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:border-rose-800';

                    return (
                      <tr key={log.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${badgeColor}`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {log.entity}
                          {log.entity_id && <span className="text-slate-400 font-normal"> #{log.entity_id}</span>}
                        </td>
                        <td className="py-3 px-4 max-w-sm">
                          <p className="font-medium text-slate-900 dark:text-slate-100 truncate">{log.details || '—'}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{log.user_name || 'Hệ thống'}</p>
                          {log.user_email && <p className="text-[10px] text-slate-400">{log.user_email}</p>}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                          {log.ip_address || '127.0.0.1'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-[11px] text-slate-500">
                          {new Date(log.created_at).toLocaleString('vi-VN')}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      Không có bản ghi nhật ký nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
              <span>Trang {page} / {totalPages}</span>
              <div className="flex items-center gap-1">
                <button
                  disabled={page <= 1}
                  onClick={() => loadLogs(page - 1)}
                  className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40"
                >
                  Trước
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => loadLogs(page + 1)}
                  className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40"
                >
                  Sau
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
