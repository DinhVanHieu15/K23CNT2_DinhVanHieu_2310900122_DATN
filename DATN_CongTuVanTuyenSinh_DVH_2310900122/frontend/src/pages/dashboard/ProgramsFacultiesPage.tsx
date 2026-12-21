import React, { useEffect, useState } from 'react';
import { 
  BookOpen, 
  Building, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Check, 
  X, 
  RefreshCw, 
  AlertCircle,
  GraduationCap,
  ExternalLink
} from 'lucide-react';
import { apiService } from '../../services/api';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';

export const ProgramsFacultiesPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'programs' | 'faculties'>('programs');
  const [programs, setPrograms] = useState<any[]>([]);
  const [faculties, setFaculties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal State
  const [isProgramModalOpen, setIsProgramModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<any | null>(null);
  const [programForm, setProgramForm] = useState({
    code: '',
    name: '',
    facultyId: '',
    degreeLevel: 'Cử nhân',
    durationYears: 4,
    quota: 100,
    benchmarkScore: 22.0,
    isActive: true,
    description: ''
  });

  // Faculty Modal State
  const [isFacultyModalOpen, setIsFacultyModalOpen] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState<any | null>(null);
  const [facultyForm, setFacultyForm] = useState({
    code: '',
    name: '',
    description: '',
    email: '',
    phone: '',
    websiteUrl: ''
  });

  const [saving, setSaving] = useState(false);
  const [deletingProgram, setDeletingProgram] = useState<{ id: number; name: string } | null>(null);
  const [deletingLoading, setDeletingLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [progs, facs] = await Promise.all([
        apiService.getPrograms(),
        apiService.getFaculties()
      ]);
      setPrograms(progs || []);
      setFaculties(facs || []);
    } catch (error) {
      console.error('Lỗi khi tải ngành & khoa:', error);
      showToast('Không thể tải dữ liệu ngành và khoa!', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Program Handlers
  const handleOpenAddProgram = () => {
    setEditingProgram(null);
    setProgramForm({
      code: '',
      name: '',
      facultyId: faculties[0]?.id ? String(faculties[0].id) : '',
      degreeLevel: 'Cử nhân',
      durationYears: 4,
      quota: 100,
      benchmarkScore: 22.0,
      isActive: true,
      description: ''
    });
    setIsProgramModalOpen(true);
  };

  const handleOpenEditProgram = (p: any) => {
    setEditingProgram(p);
    setProgramForm({
      code: p.code || '',
      name: p.name || '',
      facultyId: String(p.faculty_id || p.facultyId || ''),
      degreeLevel: p.degree_level || p.degreeLevel || 'Cử nhân',
      durationYears: Number(p.duration_years || p.durationYears) || 4,
      quota: Number(p.quota) || 100,
      benchmarkScore: Number(p.benchmark_score || p.benchmarkScore) || 20.0,
      isActive: Boolean(p.is_active ?? true),
      description: p.description || ''
    });
    setIsProgramModalOpen(true);
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!programForm.code || !programForm.name) {
      showToast('Vui lòng nhập đầy đủ mã và tên ngành!', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editingProgram) {
        await apiService.updateProgramAdmin(editingProgram.id, programForm);
        showToast('Cập nhật ngành đào tạo thành công!');
      } else {
        await apiService.createProgramAdmin(programForm);
        showToast('Thêm ngành đào tạo mới thành công!');
      }
      setIsProgramModalOpen(false);
      await loadData();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Lỗi khi lưu ngành đào tạo!', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteProgram = async () => {
    if (!deletingProgram) return;
    setDeletingLoading(true);
    try {
      await apiService.deleteProgramAdmin(deletingProgram.id);
      showToast('Đã xóa ngành học thành công!');
      setDeletingProgram(null);
      await loadData();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Không thể xóa ngành học!', 'error');
    } finally {
      setDeletingLoading(false);
    }
  };

  // Faculty Handlers
  const handleOpenAddFaculty = () => {
    setEditingFaculty(null);
    setFacultyForm({ code: '', name: '', description: '', email: '', phone: '', websiteUrl: '' });
    setIsFacultyModalOpen(true);
  };

  const handleOpenEditFaculty = (f: any) => {
    setEditingFaculty(f);
    setFacultyForm({
      code: f.code || '',
      name: f.name || '',
      description: f.description || '',
      email: f.email || '',
      phone: f.phone || '',
      websiteUrl: f.website_url || f.websiteUrl || ''
    });
    setIsFacultyModalOpen(true);
  };

  const handleSaveFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!facultyForm.name) {
      showToast('Tên khoa chuyên môn là bắt buộc!', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editingFaculty) {
        await apiService.updateFacultyAdmin(editingFaculty.id, facultyForm);
        showToast('Cập nhật thông tin khoa thành công!');
      } else {
        await apiService.createFacultyAdmin(facultyForm);
        showToast('Thêm khoa chuyên môn mới thành công!');
      }
      setIsFacultyModalOpen(false);
      await loadData();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Lỗi khi lưu khoa chuyên môn!', 'error');
    } finally {
      setSaving(false);
    }
  };

  const filteredPrograms = programs.filter(
    (p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.code?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredFaculties = faculties.filter(
    (f) =>
      f.name?.toLowerCase().includes(search.toLowerCase()) ||
      f.code?.toLowerCase().includes(search.toLowerCase())
  );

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
            <BookOpen className="w-6 h-6 text-indigo-600" />
            <span>Khoa & Ngành Đào Tạo</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Quản lý danh mục ngành học, khoa chuyên môn, chỉ tiêu và điểm chuẩn dự kiến năm 2026.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="p-2 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition text-slate-600"
            title="Tải lại dữ liệu"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          {activeTab === 'programs' ? (
            <button
              onClick={handleOpenAddProgram}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#102f4d] hover:bg-slate-800 rounded-md transition shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Ngành Mới</span>
            </button>
          ) : (
            <button
              onClick={handleOpenAddFaculty}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#102f4d] hover:bg-slate-800 rounded-md transition shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Khoa Mới</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs & Search Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-200 dark:bg-slate-800 rounded-md self-start">
          <button
            onClick={() => setActiveTab('programs')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
              activeTab === 'programs'
                ? 'bg-white dark:bg-slate-900 text-[#102f4d] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Ngành Đào tạo ({programs.length})
          </button>
          <button
            onClick={() => setActiveTab('faculties')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
              activeTab === 'faculties'
                ? 'bg-white dark:bg-slate-900 text-[#102f4d] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Khoa Chuyên môn ({faculties.length})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Tìm kiếm ${activeTab === 'programs' ? 'ngành...' : 'khoa...'}`}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Table Content */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 text-xs">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Đang tải dữ liệu từ cơ sở dữ liệu...
        </div>
      ) : activeTab === 'programs' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Mã ngành</th>
                  <th className="py-3 px-4">Tên ngành đào tạo</th>
                  <th className="py-3 px-4">Khoa phụ trách</th>
                  <th className="py-3 px-4 text-center">Chỉ tiêu</th>
                  <th className="py-3 px-4 text-center">Điểm chuẩn dự kiến</th>
                  <th className="py-3 px-4 text-center">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredPrograms.length > 0 ? (
                  filteredPrograms.map((p) => {
                    const faculty = faculties.find((f) => f.id === p.faculty_id);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                        <td className="py-3 px-4 font-mono font-bold text-indigo-600">{p.code}</td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-900 dark:text-slate-100">{p.name}</p>
                          <p className="text-[10px] text-slate-400">{p.degree_level || 'Cử nhân'} • {p.duration_years || 4} năm</p>
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                          {faculty ? faculty.name : p.faculty_name || '—'}
                        </td>
                        <td className="py-3 px-4 text-center font-semibold text-slate-800 dark:text-slate-200">
                          {p.quota || 100}
                        </td>
                        <td className="py-3 px-4 text-center font-bold text-[#102f4d] dark:text-indigo-400">
                          {p.benchmark_score ? Number(p.benchmark_score).toFixed(1) : '20.0'}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              p.is_active !== 0
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {p.is_active !== 0 ? 'Tuyển sinh' : 'Tạm dừng'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenEditProgram(p)}
                              className="p-1 rounded text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                              title="Sửa thông tin"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setDeletingProgram({ id: p.id, name: p.name })}
                              className="p-1 rounded text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                              title="Xóa ngành"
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
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Không tìm thấy ngành học nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Mã khoa</th>
                  <th className="py-3 px-4">Tên khoa chuyên môn</th>
                  <th className="py-3 px-4">Mô tả</th>
                  <th className="py-3 px-4">Email liên hệ</th>
                  <th className="py-3 px-4">Hotline</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredFaculties.length > 0 ? (
                  filteredFaculties.map((f) => (
                    <tr key={f.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                      <td className="py-3 px-4 font-mono font-bold text-indigo-600">{f.code || `KHOA-${f.id}`}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">{f.name}</td>
                      <td className="py-3 px-4 text-slate-500 max-w-xs truncate">{f.description || 'Chưa có mô tả'}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{f.email || '—'}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{f.phone || '—'}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEditFaculty(f)}
                            className="p-1 rounded text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            title="Sửa khoa"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      Không tìm thấy khoa chuyên môn nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Thêm / Sửa Ngành */}
      {isProgramModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md w-full max-w-lg shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-[#102f4d] dark:text-white">
                {editingProgram ? 'Cập nhật Ngành Đào Tạo' : 'Thêm Ngành Đào Tạo Mới'}
              </h3>
              <button onClick={() => setIsProgramModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProgram} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Mã ngành *</label>
                  <input
                    type="text"
                    required
                    value={programForm.code}
                    onChange={(e) => setProgramForm({ ...programForm, code: e.target.value })}
                    placeholder="VD: 7480201"
                    className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Khoa chuyên môn</label>
                  <select
                    value={programForm.facultyId}
                    onChange={(e) => setProgramForm({ ...programForm, facultyId: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                  >
                    <option value="">Chọn khoa...</option>
                    {faculties.map((f) => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Tên ngành đào tạo *</label>
                <input
                  type="text"
                  required
                  value={programForm.name}
                  onChange={(e) => setProgramForm({ ...programForm, name: e.target.value })}
                  placeholder="VD: Công nghệ Thông tin"
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Chỉ tiêu (2026)</label>
                  <input
                    type="number"
                    min="1"
                    value={programForm.quota}
                    onChange={(e) => setProgramForm({ ...programForm, quota: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Điểm chuẩn dự kiến</label>
                  <input
                    type="number"
                    step="0.1"
                    value={programForm.benchmarkScore}
                    onChange={(e) => setProgramForm({ ...programForm, benchmarkScore: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Thời gian (năm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={programForm.durationYears}
                    onChange={(e) => setProgramForm({ ...programForm, durationYears: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Mô tả tóm tắt</label>
                <textarea
                  rows={3}
                  value={programForm.description}
                  onChange={(e) => setProgramForm({ ...programForm, description: e.target.value })}
                  placeholder="Giới thiệu mục tiêu đào tạo, cơ hội nghề nghiệp..."
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsProgramModalOpen(false)}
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

      {/* Modal Thêm / Sửa Khoa */}
      {isFacultyModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md w-full max-w-md shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-[#102f4d] dark:text-white">
                {editingFaculty ? 'Cập nhật Khoa Chuyên Môn' : 'Thêm Khoa Chuyên Môn Mới'}
              </h3>
              <button onClick={() => setIsFacultyModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveFaculty} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Mã khoa</label>
                <input
                  type="text"
                  value={facultyForm.code}
                  onChange={(e) => setFacultyForm({ ...facultyForm, code: e.target.value })}
                  placeholder="VD: CNTT, KT, KTS..."
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Tên khoa *</label>
                <input
                  type="text"
                  required
                  value={facultyForm.name}
                  onChange={(e) => setFacultyForm({ ...facultyForm, name: e.target.value })}
                  placeholder="VD: Khoa Công nghệ Thông tin"
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Email</label>
                  <input
                    type="email"
                    value={facultyForm.email}
                    onChange={(e) => setFacultyForm({ ...facultyForm, email: e.target.value })}
                    placeholder="hieudinhvan464@gmail.com"
                    className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Hotline</label>
                  <input
                    type="text"
                    value={facultyForm.phone}
                    onChange={(e) => setFacultyForm({ ...facultyForm, phone: e.target.value })}
                    placeholder="0359417365"
                    className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Mô tả</label>
                <textarea
                  rows={3}
                  value={facultyForm.description}
                  onChange={(e) => setFacultyForm({ ...facultyForm, description: e.target.value })}
                  placeholder="Giới thiệu về khoa chuyên môn..."
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsFacultyModalOpen(false)}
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
      {/* Modal Xác nhận Xóa Ngành học */}
      <ConfirmDeleteModal
        isOpen={!!deletingProgram}
        onClose={() => setDeletingProgram(null)}
        onConfirm={confirmDeleteProgram}
        title="Xác nhận xóa ngành đào tạo"
        itemName={deletingProgram?.name}
        description="Ngành đào tạo này sẽ bị xóa khỏi đề án và danh mục đào tạo của nhà trường."
        confirmText="Xác nhận xóa"
        loading={deletingLoading}
      />
    </div>
  );
};
