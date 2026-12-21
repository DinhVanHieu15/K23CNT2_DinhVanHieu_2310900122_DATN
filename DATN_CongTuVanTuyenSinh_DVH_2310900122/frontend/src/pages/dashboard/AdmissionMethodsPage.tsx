import React, { useEffect, useState } from 'react';
import { 
  ListChecks, 
  Plus, 
  Edit3, 
  Trash2, 
  Check, 
  X, 
  RefreshCw, 
  AlertCircle,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import { apiService } from '../../services/api';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';

export const AdmissionMethodsPage: React.FC = () => {
  const [methods, setMethods] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMethod, setEditingMethod] = useState<any | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    isActive: true
  });
  const [saving, setSaving] = useState(false);
  const [deletingItem, setDeletingItem] = useState<{ id: number; name: string } | null>(null);
  const [deletingLoading, setDeletingLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const loadMethods = async () => {
    setLoading(true);
    try {
      const data = await apiService.getAdmissionMethodsAdmin();
      setMethods(data || []);
    } catch (error) {
      console.error('Lỗi khi tải phương thức tuyển sinh:', error);
      showToast('Không thể tải danh sách phương thức tuyển sinh!', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMethods();
  }, []);

  const handleOpenAdd = () => {
    setEditingMethod(null);
    setFormData({ name: '', code: '', description: '', isActive: true });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (m: any) => {
    setEditingMethod(m);
    setFormData({
      name: m.name || '',
      code: m.code || '',
      description: m.description || '',
      isActive: m.is_active !== 0
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.code) {
      showToast('Vui lòng nhập tên và mã phương thức!', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editingMethod) {
        await apiService.updateAdmissionMethod(editingMethod.id, formData);
        showToast('Cập nhật phương thức tuyển sinh thành công!');
      } else {
        await apiService.createAdmissionMethod(formData);
        showToast('Thêm phương thức tuyển sinh mới thành công!');
      }
      setIsModalOpen(false);
      await loadMethods();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Có lỗi xảy ra khi lưu!', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deletingItem) return;
    setDeletingLoading(true);
    try {
      await apiService.deleteAdmissionMethod(deletingItem.id);
      showToast('Đã xóa phương thức tuyển sinh thành công!');
      setDeletingItem(null);
      await loadMethods();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Lỗi khi xóa phương thức!', 'error');
    } finally {
      setDeletingLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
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
            <ListChecks className="w-6 h-6 text-indigo-600" />
            <span>Phương Thức Tuyển Sinh</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Quản trị các phương thức xét tuyển đại học chính quy áp dụng cho năm 2026.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadMethods}
            className="p-2 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition text-slate-600"
            title="Tải lại dữ liệu"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#102f4d] hover:bg-slate-800 rounded-md transition shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Phương Thức Mới</span>
          </button>
        </div>
      </div>

      {/* Grid or Table of Methods */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 text-xs">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Đang tải phương thức tuyển sinh...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {methods.map((m) => (
            <div
              key={m.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-5 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900">
                    {m.code}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      m.is_active !== 0
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {m.is_active !== 0 ? 'Đang kích hoạt' : 'Tạm dừng'}
                  </span>
                </div>

                <h3 className="text-base font-bold text-[#102f4d] dark:text-white mt-3">
                  {m.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  {m.description || 'Chưa có hướng dẫn quy chế xét tuyển.'}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400 text-[11px]">
                  Áp dụng: {m.program_count || 'Toàn trường'} ngành
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEdit(m)}
                    className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-800 rounded transition"
                    title="Chỉnh sửa"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeletingItem({ id: m.id, name: m.name })}
                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded transition cursor-pointer"
                    title="Xóa phương thức"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Thêm / Sửa */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md w-full max-w-md shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-[#102f4d] dark:text-white">
                {editingMethod ? 'Cập nhật Phương Thức' : 'Thêm Phương Thức Mới'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Mã phương thức *</label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="VD: THPT, HOC_BA, DGNL, TUYEN_THANG"
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Tên phương thức xét tuyển *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="VD: Xét kết quả thi tốt nghiệp THPT"
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Mô tả quy chế & tiêu chí</label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Tiêu chí đánh giá, điều kiện nộp hồ sơ..."
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                ></textarea>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isActiveToggle"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="isActiveToggle" className="font-medium text-slate-700 dark:text-slate-300">
                  Đang mở nhận hồ sơ phương thức này
                </label>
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
                  disabled={saving}
                  className="px-4 py-1.5 bg-[#102f4d] text-white rounded-md hover:bg-slate-800 font-semibold flex items-center gap-1.5 disabled:opacity-60"
                >
                  {saving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Lưu thông tin</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal Xác nhận Xóa Phương thức */}
      <ConfirmDeleteModal
        isOpen={!!deletingItem}
        onClose={() => setDeletingItem(null)}
        onConfirm={confirmDelete}
        title="Xác nhận xóa phương thức xét tuyển"
        itemName={deletingItem?.name}
        description="Phương thức xét tuyển này sẽ bị xóa khỏi hệ thống thông tin tuyển sinh."
        confirmText="Xác nhận xóa"
        loading={deletingLoading}
      />
    </div>
  );
};
