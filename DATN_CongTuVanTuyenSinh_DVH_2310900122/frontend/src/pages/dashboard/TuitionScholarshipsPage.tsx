import React, { useEffect, useState } from 'react';
import { 
  Award, 
  DollarSign, 
  Plus, 
  RefreshCw, 
  AlertCircle, 
  Check, 
  X, 
  BookOpen,
  Info
} from 'lucide-react';
import { apiService } from '../../services/api';

export const TuitionScholarshipsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'tuition' | 'scholarships'>('tuition');
  const [tuitionList, setTuitionList] = useState<any[]>([]);
  const [scholarships, setScholarships] = useState<any[]>([]);
  const [programs, setPrograms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State for Tuition
  const [isTuitionModalOpen, setIsTuitionModalOpen] = useState(false);
  const [tuitionForm, setTuitionForm] = useState({
    programId: '',
    creditsPerYear: 30,
    tuitionPerCredit: 650000,
    estimatedAnnualFee: 19500000,
    notes: 'Thu theo từng học kỳ thực học'
  });

  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [tList, sList, pList] = await Promise.all([
        apiService.getTuitionPoliciesAdmin(),
        apiService.getScholarships(),
        apiService.getPrograms()
      ]);
      setTuitionList(tList || []);
      setScholarships(sList || []);
      setPrograms(pList || []);
    } catch (error) {
      console.error('Lỗi khi tải học phí & học bổng:', error);
      showToast('Không thể tải dữ liệu chính sách tài chính!', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAddTuition = () => {
    setTuitionForm({
      programId: programs[0]?.id ? String(programs[0].id) : '',
      creditsPerYear: 30,
      tuitionPerCredit: 650000,
      estimatedAnnualFee: 19500000,
      notes: 'Thu theo từng học kỳ thực học'
    });
    setIsTuitionModalOpen(true);
  };

  const handleSaveTuition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tuitionForm.programId) {
      showToast('Vui lòng chọn ngành đào tạo!', 'error');
      return;
    }
    setSaving(true);
    try {
      await apiService.createTuitionPolicy({
        programId: Number(tuitionForm.programId),
        creditsPerYear: Number(tuitionForm.creditsPerYear),
        tuitionPerCredit: Number(tuitionForm.tuitionPerCredit),
        estimatedAnnualFee: Number(tuitionForm.estimatedAnnualFee),
        notes: tuitionForm.notes
      });
      showToast('Thêm định mức học phí thành công!');
      setIsTuitionModalOpen(false);
      await loadData();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Có lỗi khi lưu định mức học phí!', 'error');
    } finally {
      setSaving(false);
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
            <Award className="w-6 h-6 text-indigo-600" />
            <span>Học Phí & Học Bổng Tuyển Sinh</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Chính sách tài chính minh bạch, định mức tín chỉ và các gói học bổng khuyến khích tài năng 2026.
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
          {activeTab === 'tuition' && (
            <button
              onClick={handleOpenAddTuition}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#102f4d] hover:bg-slate-800 rounded-md transition shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Chính Sách Học Phí</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-200 dark:bg-slate-800 rounded-md self-start w-fit">
        <button
          onClick={() => setActiveTab('tuition')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
            activeTab === 'tuition'
              ? 'bg-white dark:bg-slate-900 text-[#102f4d] dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          Định Mức Học Phí ({tuitionList.length})
        </button>
        <button
          onClick={() => setActiveTab('scholarships')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
            activeTab === 'scholarships'
              ? 'bg-white dark:bg-slate-900 text-[#102f4d] dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          Học Bổng Tuyển Sinh ({scholarships.length})
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 text-xs">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Đang tải dữ liệu học phí & học bổng...
        </div>
      ) : activeTab === 'tuition' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Ngành đào tạo</th>
                  <th className="py-3 px-4 text-center">Năm tuyển sinh</th>
                  <th className="py-3 px-4 text-right">Tín chỉ / Năm</th>
                  <th className="py-3 px-4 text-right">Học phí / Tín chỉ</th>
                  <th className="py-3 px-4 text-right">Học phí dự kiến / Năm</th>
                  <th className="py-3 px-4">Ghi chú chính sách</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {tuitionList.length > 0 ? (
                  tuitionList.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                      <td className="py-3 px-4">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">{t.program_name || 'Tất cả các ngành'}</span>
                        {t.program_code && <span className="ml-1.5 font-mono text-[10px] text-slate-400 font-normal">({t.program_code})</span>}
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-slate-700 dark:text-slate-300">
                        {t.admission_year || 2026}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-slate-800 dark:text-slate-200">
                        {t.credits_per_year || 30} tín chỉ
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {Number(t.tuition_per_credit).toLocaleString('vi-VN')} đ
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-extrabold text-[#102f4d] dark:text-emerald-400">
                        {Number(t.estimated_annual_fee || (t.credits_per_year * t.tuition_per_credit)).toLocaleString('vi-VN')} đ
                      </td>
                      <td className="py-3 px-4 text-slate-500 max-w-xs truncate">
                        {t.notes || 'Không phát sinh phụ phí'}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      Chưa có định mức học phí cụ thể. Hãy thêm mới bằng nút phía trên.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scholarships.length > 0 ? (
            scholarships.map((s) => (
              <div
                key={s.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-amber-600 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-900">
                      {s.value || '100% Học phí'}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      Suất: {s.quota || 'Không giới hạn'}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#102f4d] dark:text-white mt-3">
                    {s.name}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                    {s.description || 'Học bổng khuyến khích thí sinh có điểm xét tuyển cao hoặc đạt giải học sinh giỏi.'}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Tiêu chí: </span>
                  {s.criteria || 'Điểm xét tuyển từ 26.0 trở lên'}
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-8 text-center text-slate-400 bg-white rounded-md border">
              Chưa có thông tin học bổng.
            </div>
          )}
        </div>
      )}

      {/* Modal Thêm Chính Sách Học Phí */}
      {isTuitionModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md w-full max-w-md shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-[#102f4d] dark:text-white">
                Thêm Định Mức Học Phí Ngành
              </h3>
              <button onClick={() => setIsTuitionModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTuition} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Ngành đào tạo *</label>
                <select
                  required
                  value={tuitionForm.programId}
                  onChange={(e) => setTuitionForm({ ...tuitionForm, programId: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                >
                  <option value="">Chọn ngành...</option>
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.code})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Tín chỉ / năm</label>
                  <input
                    type="number"
                    value={tuitionForm.creditsPerYear}
                    onChange={(e) => setTuitionForm({ ...tuitionForm, creditsPerYear: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Đơn giá / tín chỉ (VNĐ)</label>
                  <input
                    type="number"
                    step="10000"
                    value={tuitionForm.tuitionPerCredit}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setTuitionForm({
                        ...tuitionForm,
                        tuitionPerCredit: val,
                        estimatedAnnualFee: val * tuitionForm.creditsPerYear
                      });
                    }}
                    className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Học phí dự kiến cả năm (VNĐ)</label>
                <input
                  type="number"
                  value={tuitionForm.estimatedAnnualFee}
                  onChange={(e) => setTuitionForm({ ...tuitionForm, estimatedAnnualFee: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 font-mono font-bold text-indigo-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Ghi chú chính sách</label>
                <input
                  type="text"
                  value={tuitionForm.notes}
                  onChange={(e) => setTuitionForm({ ...tuitionForm, notes: e.target.value })}
                  placeholder="VD: Cam kết không tăng quá 10%/năm"
                  className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsTuitionModalOpen(false)}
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
                  <span>Lưu chính sách</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
