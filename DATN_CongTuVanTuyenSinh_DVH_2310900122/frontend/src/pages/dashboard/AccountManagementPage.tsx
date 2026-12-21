import React, { useEffect, useState } from 'react';
import { 
  ShieldCheck, 
  Users, 
  Search, 
  Crown, 
  UserCog, 
  BriefcaseBusiness, 
  Trash2,
  Lock,
  Unlock,
  Plus,
  RefreshCw,
  Check,
  X,
  AlertCircle,
  Eye
} from 'lucide-react';
import { apiService } from '../../services/api';
import { AccountUser, UserRole, UserProfile } from '../../types';
import { useApp } from '../../context/AppContext';
import { UserRoleBadge, UserStatusBadge, UserDetailDrawer } from '../../components/user';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';

const roleOptions: { value: UserRole; label: string; description: string }[] = [
  { value: 'candidate', label: 'Thí sinh / Phụ huynh', description: 'Tra cứu & theo dõi hồ sơ tư vấn' },
  { value: 'staff_admissions', label: 'Cán bộ Tuyển sinh', description: 'Tiếp nhận & tư vấn hồ sơ thí sinh' },
  { value: 'editor', label: 'Biên tập viên', description: 'Quản lý tin tức, bài viết & FAQ' },
  { value: 'admin', label: 'Quản trị viên', description: 'Toàn quyền quản trị hệ thống' }
];

export const AccountManagementPage: React.FC = () => {
  const { currentUser } = useApp();
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  // Create User Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userForm, setUserForm] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
    role: 'staff_admissions'
  });
  const [creating, setCreating] = useState(false);
  const [drawerUser, setDrawerUser] = useState<UserProfile | null>(null);
  const [deletingUser, setDeletingUser] = useState<{ id: string; name: string } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const loadAccounts = async () => {
    setLoading(true);
    try {
      const data = await apiService.getUsers();
      let list: any[] = [];
      if (Array.isArray(data)) {
        list = data;
      } else if (data && Array.isArray((data as any).data)) {
        list = (data as any).data;
      }
      setAccounts(list);
    } catch (error) {
      console.error('[AccountPage] ❌ Lỗi khi tải danh sách user:', error);
      showToast('Không thể tải danh sách tài khoản!', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const handleRoleChange = async (userId: string | number, newRole: UserRole) => {
    try {
      await apiService.updateUserRole(String(userId), newRole);
      showToast(`Đã thay đổi vai trò tài khoản thành "${newRole}"!`);
      await loadAccounts();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Có lỗi xảy ra khi cập nhật quyền!', 'error');
    }
  };

  const handleToggleStatus = async (user: any) => {
    const isCurrentlyActive = user.is_active !== 0;
    const targetState = !isCurrentlyActive;

    if (String(user.id) === String(currentUser?.id) && !targetState) {
      showToast('Bạn không thể tự khóa tài khoản của chính mình!', 'error');
      return;
    }

    try {
      await apiService.toggleUserStatusAdmin(user.id, targetState);
      showToast(targetState ? 'Đã mở khóa tài khoản!' : 'Đã khóa tài khoản thành công!');
      await loadAccounts();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Không thể thay đổi trạng thái tài khoản!', 'error');
    }
  };

  const confirmDeleteUser = async () => {
    if (!deletingUser) return;
    setDeleteLoading(true);
    try {
      await apiService.deleteUser(deletingUser.id);
      showToast('Đã xóa vĩnh viễn tài khoản người dùng khỏi hệ thống!');
      setDeletingUser(null);
      await loadAccounts();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Có lỗi xảy ra khi xóa tài khoản!', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userForm.email || !userForm.password || !userForm.fullName) {
      showToast('Vui lòng điền đầy đủ Email, Mật khẩu và Họ tên!', 'error');
      return;
    }
    setCreating(true);
    try {
      await apiService.createUserAdmin(userForm);
      showToast('Tạo tài khoản người dùng mới thành công!');
      setIsModalOpen(false);
      setUserForm({ email: '', password: '', fullName: '', phone: '', role: 'staff_admissions' });
      await loadAccounts();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Có lỗi xảy ra khi tạo tài khoản!', 'error');
    } finally {
      setCreating(false);
    }
  };

  const filtered = accounts.filter((account) => {
    if (!account) return false;
    const query = search.toLowerCase().trim();
    const roleMatch = roleFilter === 'all' || account.role === roleFilter;

    if (!roleMatch) return false;
    if (!query) return true;

    const name = (account.name || '').toLowerCase();
    const email = (account.email || '').toLowerCase();
    const phone = (account.phone || '').toLowerCase();

    return name.includes(query) || email.includes(query) || phone.includes(query);
  });

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Toast Alert */}
      {toastMsg && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-2.5 rounded-md text-xs font-semibold shadow-md flex items-center gap-2 border ${
            toastMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
              : 'bg-rose-50 text-rose-800 border-rose-300'
          }`}
        >
          {toastMsg.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{toastMsg.text}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#102f4d] dark:text-slate-100 flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-600" />
            <span>Quản Lý Tài Khoản & Phân Quyền (RBAC)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Quản trị danh sách người dùng MySQL thực tế, phân cấp vai trò Quản trị viên, Cán bộ tuyển sinh, Biên tập viên và Thí sinh.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadAccounts}
            className="p-2 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition text-slate-600"
            title="Tải lại dữ liệu"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#102f4d] hover:bg-slate-800 rounded-md transition shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Tài Khoản Mới</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo họ tên, email hoặc số điện thoại..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Lọc vai trò:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md"
          >
            <option value="all">Tất cả vai trò ({accounts.length})</option>
            <option value="admin">Quản trị viên (Admin)</option>
            <option value="staff_admissions">Cán bộ Tuyển sinh</option>
            <option value="editor">Biên tập viên</option>
            <option value="candidate">Thí sinh / Phụ huynh</option>
          </select>
        </div>
      </div>

      {/* Accounts Table */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 text-xs">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Đang tải danh sách tài khoản từ MySQL...
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Tài khoản & Email</th>
                  <th className="py-3 px-4">Số điện thoại</th>
                  <th className="py-3 px-4">Phân quyền vai trò</th>
                  <th className="py-3 px-4 text-center">Trạng thái</th>
                  <th className="py-3 px-4">Ngày đăng ký</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.length > 0 ? (
                  filtered.map((u) => {
                    const isActive = u.is_active !== 0;
                    const isSelf = String(u.id) === String(currentUser?.id);

                    return (
                      <tr key={u.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-md bg-[#102f4d] text-white flex items-center justify-center font-bold text-xs uppercase shrink-0">
                              {(u.name || 'U')[0]}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                                <span>{u.name || 'Người dùng'}</span>
                                {isSelf && (
                                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                                    Bạn
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-slate-400 font-mono">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">
                          {u.phone || '—'}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={u.role || 'candidate'}
                            onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                            className="px-2 py-1 text-xs border border-slate-200 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-300"
                          >
                            {roleOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <UserStatusBadge status={isActive ? 'active' : 'locked'} />
                        </td>
                        <td className="py-3 px-4 text-slate-500 text-[11px]">
                          {u.created_at ? new Date(u.created_at).toLocaleDateString('vi-VN') : '—'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setDrawerUser(u)}
                              className="p-1.5 rounded text-slate-500 hover:text-blue-900 hover:bg-blue-50 transition"
                              title="Xem chi tiết hồ sơ"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleToggleStatus(u)}
                              className={`p-1.5 rounded transition ${
                                isActive
                                  ? 'text-slate-500 hover:text-amber-600 hover:bg-amber-50'
                                  : 'text-emerald-600 hover:bg-emerald-50'
                              }`}
                              title={isActive ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                            >
                              {isActive ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              onClick={() => {
                                if (isSelf) {
                                  showToast('Bạn không thể xóa tài khoản của chính mình!', 'error');
                                  return;
                                }
                                setDeletingUser({ id: String(u.id), name: u.name || u.email });
                              }}
                              disabled={isSelf}
                              className="p-1.5 rounded text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition disabled:opacity-30 cursor-pointer"
                              title="Xóa tài khoản"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      Không tìm thấy tài khoản nào phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Tạo Người Dùng Mới */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md w-full max-w-md shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-[#102f4d] dark:text-white">
                Thêm Tài Khoản Người Dùng Mới
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Họ và tên *</label>
                <input
                  type="text"
                  required
                  value={userForm.fullName}
                  onChange={(e) => setUserForm({ ...userForm, fullName: e.target.value })}
                  placeholder="VD: TS. Nguyễn Văn A"
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Email đăng nhập *</label>
                <input
                  type="email"
                  required
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  placeholder="canbo@datndvh.edu.vn"
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Mật khẩu ban đầu *</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                    placeholder="Tối thiểu 8 ký tự"
                    className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Số điện thoại</label>
                  <input
                    type="text"
                    value={userForm.phone}
                    onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
                    placeholder="0912345678"
                    className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Phân quyền vai trò</label>
                <select
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 font-semibold"
                >
                  {roleOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label} — {opt.description}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-50 font-medium"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-1.5 bg-[#102f4d] text-white rounded-md hover:bg-slate-800 font-semibold flex items-center gap-1.5 disabled:opacity-60"
                >
                  {creating && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Tạo tài khoản</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Drawer xem chi tiết hồ sơ người dùng / thí sinh */}
      <UserDetailDrawer
        isOpen={!!drawerUser}
        user={drawerUser}
        onClose={() => setDrawerUser(null)}
        onToggleLock={(userId) => {
          const target = accounts.find((a) => String(a.id) === String(userId));
          if (target) handleToggleStatus(target);
          setDrawerUser(null);
        }}
      />

      {/* Modal Xác nhận Xóa Tài khoản */}
      <ConfirmDeleteModal
        isOpen={!!deletingUser}
        onClose={() => setDeletingUser(null)}
        onConfirm={confirmDeleteUser}
        title="Xác nhận xóa tài khoản"
        itemName={deletingUser?.name}
        description="Tài khoản này sẽ bị xóa vĩnh viễn khỏi hệ thống cùng toàn bộ dữ liệu phiên đăng nhập và hồ sơ liên quan. Hành động này không thể hoàn tác."
        confirmText="Xác nhận xóa"
        loading={deleteLoading}
      />
    </div>
  );
};