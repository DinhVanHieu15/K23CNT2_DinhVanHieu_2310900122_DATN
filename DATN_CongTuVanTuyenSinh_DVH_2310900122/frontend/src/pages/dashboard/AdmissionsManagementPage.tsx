import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { 
  Users, 
  Search, 
  Filter, 
  Phone, 
  Mail, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  RefreshCw, 
  GraduationCap, 
  Edit3, 
  MapPin, 
  Building,
  Calendar,
  X,
  Check,
  PhoneCall,
  PlusCircle,
  Sparkles,
  HelpCircle,
  FileText,
  BadgeAlert,
  ArrowRight
} from 'lucide-react';
import { apiService } from '../../services/api';
import { Program, AdmissionMethod } from '../../types';

interface ConsultationItem {
  id: number;
  candidate_name: string;
  candidate_phone: string;
  candidate_email: string | null;
  high_school: string | null;
  province: string | null;
  program_name: string | null;
  program_code: string | null;
  method_name: string | null;
  status: 'pending' | 'in_progress' | 'contacted' | 'enrolled' | 'cancelled';
  notes: string | null;
  created_at: string;
}

export const AdmissionsManagementPage: React.FC = () => {
  const location = useLocation();
  const isConsultationRoute = location.pathname.includes('/consultations');

  // Tab: 'consultations' (Yêu cầu tư vấn & Hotline) hoặc 'applications' (Hồ sơ xét tuyển chính thức)
  const [activeTab, setActiveTab] = useState<'consultations' | 'applications'>(
    isConsultationRoute ? 'consultations' : 'applications'
  );

  const [requests, setRequests] = useState<ConsultationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Modal cập nhật trạng thái tư vấn
  const [selectedItem, setSelectedItem] = useState<ConsultationItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<string>('in_progress');
  const [callNote, setCallNote] = useState('');
  const [callResult, setCallResult] = useState('Đã tư vấn qua điện thoại');
  const [actionLoading, setActionLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modal thêm yêu cầu tư vấn mới từ Hotline / Trực tiếp
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newProvince, setNewProvince] = useState('Hà Nội');
  const [newHighSchool, setNewHighSchool] = useState('');
  const [newProgramId, setNewProgramId] = useState<number | ''>('');
  const [newMethodId, setNewMethodId] = useState<number | ''>('');
  const [newNotes, setNewNotes] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  // Dữ liệu ngành và phương thức phục vụ tạo mới
  const [programs, setPrograms] = useState<Program[]>([]);
  const [methods, setMethods] = useState<AdmissionMethod[]>([]);

  // Tự động chuyển tab theo URL khi route thay đổi
  useEffect(() => {
    if (location.pathname.includes('/consultations')) {
      setActiveTab('consultations');
    } else if (location.pathname.includes('/admissions')) {
      setActiveTab('applications');
    }
  }, [location.pathname]);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const data = await apiService.getStaffConsultations({
        status: statusFilter === 'all' ? undefined : statusFilter,
        search: search.trim() || undefined
      });
      setRequests(data || []);
    } catch (err) {
      console.error('Lỗi khi tải danh sách hồ sơ:', err);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const loadMeta = async () => {
    try {
      const [progs, meths] = await Promise.all([
        apiService.getPrograms(),
        apiService.getAdmissionMethods()
      ]);
      setPrograms(progs || []);
      setMethods(meths || []);
      if (progs && progs.length > 0) setNewProgramId(progs[0].id);
      if (meths && meths.length > 0) setNewMethodId(meths[0].id);
    } catch (e) {
      console.error('Lỗi tải danh mục ngành & phương thức:', e);
    }
  };

  useEffect(() => {
    loadMeta();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadRequests();
    }, 300);
    return () => clearTimeout(timer);
  }, [statusFilter, search]);

  const handleOpenModal = (item: ConsultationItem) => {
    setSelectedItem(item);
    setNewStatus(item.status);
    setCallNote('');
    setCallResult('Đã tư vấn qua điện thoại');
    setModalOpen(true);
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    setActionLoading(true);
    try {
      await apiService.updateConsultationStatus(selectedItem.id, {
        status: newStatus,
        note: callNote.trim() || undefined,
        callResult
      });
      setSuccessMsg('Cập nhật trạng thái và ghi chú tư vấn thành công!');
      setTimeout(() => setSuccessMsg(null), 3000);
      setModalOpen(false);
      loadRequests();
    } catch (err) {
      alert('Không thể cập nhật trạng thái. Vui lòng thử lại.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) {
      alert('Vui lòng nhập Họ tên và Số điện thoại của thí sinh/phụ huynh!');
      return;
    }

    setCreateLoading(true);
    try {
      await apiService.submitConsultation({
        candidateName: newName.trim(),
        candidatePhone: newPhone.trim(),
        candidateEmail: newEmail.trim() || undefined,
        province: newProvince.trim() || undefined,
        highSchool: newHighSchool.trim() || undefined,
        interestedProgramId: newProgramId ? Number(newProgramId) : undefined,
        interestedMethodId: newMethodId ? Number(newMethodId) : undefined,
        notes: newNotes.trim() ? `[Tiếp nhận từ Hotline/Trực tiếp] ${newNotes.trim()}` : '[Tiếp nhận từ Hotline/Trực tiếp]'
      });

      setSuccessMsg('Đã ghi nhận yêu cầu tư vấn mới từ phụ huynh/thí sinh!');
      setTimeout(() => setSuccessMsg(null), 3500);
      setCreateModalOpen(false);
      // Reset form
      setNewName('');
      setNewPhone('');
      setNewEmail('');
      setNewHighSchool('');
      setNewNotes('');
      loadRequests();
    } catch (err) {
      alert('Có lỗi xảy ra khi tạo yêu cầu tư vấn. Vui lòng thử lại.');
    } finally {
      setCreateLoading(false);
    }
  };

  const stats = {
    total: requests.length,
    pending: requests.filter((r) => r.status === 'pending').length,
    in_progress: requests.filter((r) => r.status === 'in_progress').length,
    contacted: requests.filter((r) => r.status === 'contacted').length,
    enrolled: requests.filter((r) => r.status === 'enrolled').length
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800"><Clock className="w-3 h-3" /> Đang chờ gọi lại</span>;
      case 'in_progress':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800"><RefreshCw className="w-3 h-3" /> Đang tư vấn</span>;
      case 'contacted':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800"><CheckCircle2 className="w-3 h-3" /> Đã tư vấn xong</span>;
      case 'enrolled':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800"><GraduationCap className="w-3 h-3" /> Đã nộp hồ sơ / Trúng tuyển</span>;
      case 'cancelled':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">Đã hủy / Sai số</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-xs bg-slate-100 text-slate-800">{status}</span>;
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Tiêu đề & Thao tác */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            {activeTab === 'consultations' ? (
              <>
                <PhoneCall className="w-7 h-7 text-indigo-700 dark:text-indigo-400" />
                Quản lý Yêu cầu Tư vấn Tuyển sinh (Hotline & Chatbot Leads)
              </>
            ) : (
              <>
                <GraduationCap className="w-7 h-7 text-[#102f4d] dark:text-blue-400" />
                Hồ sơ Đăng ký Xét tuyển Đại học DATNDVH 2026
              </>
            )}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {activeTab === 'consultations'
              ? 'Tiếp nhận các yêu cầu tư vấn gọi lại từ thí sinh/phụ huynh gửi qua Website, Chatbot AI hoặc gọi đến Hotline.'
              : 'Theo dõi tiến trình hồ sơ xét tuyển trực tuyến, kết quả học bạ và trạng thái trúng tuyển đợt 1 năm 2026.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-xs sm:text-sm shadow-xs transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Tiếp nhận yêu cầu mới
          </button>

          <button
            type="button"
            onClick={loadRequests}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#102f4d] hover:bg-[#0c243b] text-white font-medium text-xs sm:text-sm shadow-xs transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Làm mới
          </button>
        </div>
      </div>

      {/* Tab Điều hướng giữa Yêu cầu tư vấn & Hồ sơ tuyển sinh */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab('consultations')}
          className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'consultations'
              ? 'border-b-2 border-indigo-700 text-indigo-700 dark:text-indigo-400'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <PhoneCall className="w-4 h-4" />
          Yêu cầu tư vấn & Hotline ({stats.total})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('applications')}
          className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'applications'
              ? 'border-b-2 border-[#102f4d] text-[#102f4d] dark:text-blue-400'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          Hồ sơ xét tuyển chính thức ({stats.enrolled + stats.in_progress})
        </button>
      </div>

      {/* Banner giải thích nghiệp vụ */}
      <div className="bg-blue-50/70 dark:bg-slate-800/60 border border-blue-200/80 dark:border-slate-700 rounded-xl p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
        <HelpCircle className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-blue-900 dark:text-blue-300">
            {activeTab === 'consultations' ? 'Khái niệm "Yêu cầu tư vấn" trong UniAd AI:' : 'Quy trình "Hồ sơ xét tuyển":'}
          </div>
          <div className="text-slate-600 dark:text-slate-400 leading-relaxed">
            {activeTab === 'consultations' ? (
              <>
                Đây là danh sách thông tin liên hệ do <strong>Phụ huynh / Thí sinh</strong> để lại qua form đăng ký tư vấn trực tuyến, hoặc được chuyển tiếp tự động từ <strong>Chatbot AI</strong> khi thí sinh yêu cầu cán bộ gọi điện tư vấn chuyên sâu. Cán bộ tuyển sinh sẽ liên hệ theo số điện thoại được cung cấp và ghi lại kết quả tư vấn vào hệ thống.
              </>
            ) : (
              <>
                Đây là danh sách các thí sinh đã chọn phương thức xét tuyển (Xét học bạ THPT, xét kết quả thi THPT 2026 hoặc tuyển thẳng). Cán bộ có thể kiểm tra thông tin khu vực, trường THPT và hướng dẫn nộp minh chứng điểm thi hoặc chốt nhập học.
              </>
            )}
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {successMsg}
        </div>
      )}

      {/* Thẻ thống kê */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Tổng số yêu cầu</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{stats.total}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
          <div className="text-xs font-medium text-amber-600 dark:text-amber-400">Chờ gọi lại</div>
          <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">{stats.pending}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
          <div className="text-xs font-medium text-blue-600 dark:text-blue-400">Đang tư vấn</div>
          <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">{stats.in_progress}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
          <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Đã chốt nhập học</div>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{stats.enrolled}</div>
        </div>
      </div>

      {/* Bộ lọc & Tìm kiếm */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadRequests();
          }}
          className="flex-1 w-full flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo họ tên thí sinh, số điện thoại, trường THPT..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#102f4d] hover:bg-[#0c243b] text-white text-xs sm:text-sm font-medium transition-colors"
          >
            Tìm
          </button>
        </form>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-hidden"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="pending">Đang chờ xử lý</option>
            <option value="in_progress">Đang tư vấn</option>
            <option value="contacted">Đã tư vấn xong</option>
            <option value="enrolled">Đã chốt nhập học</option>
            <option value="cancelled">Đã hủy</option>
          </select>
        </div>
      </div>

      {/* Bảng danh sách hồ sơ */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-bold uppercase text-[11px] tracking-wider">
                <th className="p-3.5 pl-4">Thí sinh & Liên hệ</th>
                <th className="p-3.5">Nguồn & Địa bàn</th>
                <th className="p-3.5">Ngành & Phương thức</th>
                <th className="p-3.5">Thời gian gửi</th>
                <th className="p-3.5">Trạng thái</th>
                <th className="p-3.5 pr-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#102f4d]" />
                    Đang tải danh sách dữ liệu...
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    Không tìm thấy yêu cầu tư vấn nào phù hợp.
                  </td>
                </tr>
              ) : (
                requests.map((r) => {
                  const isChatbotSource = r.notes && r.notes.toLowerCase().includes('chatbot');
                  return (
                    <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5 pl-4">
                        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          {r.candidate_name}
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-mono">
                            #{r.id}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-indigo-700 dark:text-indigo-400 font-semibold mt-0.5">
                          <Phone className="w-3.5 h-3.5" />
                          <a href={`tel:${r.candidate_phone}`} className="hover:underline" title="Gọi điện cho thí sinh">
                            {r.candidate_phone}
                          </a>
                        </div>
                        {r.candidate_email && (
                          <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3" /> {r.candidate_email}
                          </div>
                        )}
                      </td>

                      <td className="p-3.5">
                        <div className="font-medium text-slate-800 dark:text-slate-200">
                          {r.high_school || 'Trường THPT'}
                        </div>
                        <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" /> {r.province || 'Hà Nội'}
                        </div>
                        {isChatbotSource ? (
                          <div className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700">
                            <Sparkles className="w-3 h-3 text-indigo-500" /> Lead từ Chatbot AI
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600">
                            <FileText className="w-3 h-3" /> Cổng trực tuyến
                          </div>
                        )}
                      </td>

                      <td className="p-3.5">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {r.program_name || 'Tư vấn chung'}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {r.method_name || 'Xét tuyển học bạ THPT'}
                        </div>
                        {r.notes && (
                          <div className="text-[11px] text-slate-500 italic mt-1 line-clamp-1 max-w-xs" title={r.notes}>
                            "{r.notes}"
                          </div>
                        )}
                      </td>

                      <td className="p-3.5 whitespace-nowrap text-slate-500">
                        <div>{new Date(r.created_at).toLocaleDateString('vi-VN')}</div>
                        <div className="text-[11px] text-slate-400">{new Date(r.created_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</div>
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        {getStatusBadge(r.status)}
                      </td>

                      <td className="p-3.5 pr-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={`tel:${r.candidate_phone}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold text-xs transition-colors"
                            title="Gọi điện trực tiếp"
                          >
                            <Phone className="w-3.5 h-3.5" /> Gọi
                          </a>

                          <button
                            type="button"
                            onClick={() => handleOpenModal(r)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#102f4d]/10 text-[#102f4d] hover:bg-[#102f4d]/20 font-semibold text-xs transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Ghi chú & Cập nhật
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Cập nhật Trạng thái & Ghi chú tư vấn */}
      {modalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="p-4 bg-[#102f4d] text-white flex items-center justify-between">
              <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-amber-400" />
                Xử lý yêu cầu tư vấn: {selectedItem.candidate_name}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateStatus} className="p-5 space-y-4 text-xs sm:text-sm">
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg space-y-1 text-xs">
                <div><strong>Thí sinh:</strong> {selectedItem.candidate_name} ({selectedItem.candidate_phone})</div>
                <div><strong>Ngành quan tâm:</strong> {selectedItem.program_name || 'Tư vấn chung'}</div>
                {selectedItem.notes && <div className="text-slate-500 italic">"{selectedItem.notes}"</div>}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Trạng thái xử lý
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                >
                  <option value="pending">Đang chờ gọi lại (Pending)</option>
                  <option value="in_progress">Đang tư vấn / Cần gọi lại (In Progress)</option>
                  <option value="contacted">Đã tư vấn xong / Đạt yêu cầu (Contacted)</option>
                  <option value="enrolled">Đã chốt nhập học / Trúng tuyển (Enrolled)</option>
                  <option value="cancelled">Hủy / Sai số điện thoại (Cancelled)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Kết quả cuộc gọi tư vấn
                </label>
                <select
                  value={callResult}
                  onChange={(e) => setCallResult(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                >
                  <option value="Đã tư vấn qua điện thoại">Đã tư vấn qua điện thoại</option>
                  <option value="Thí sinh quan tâm học bổng">Thí sinh quan tâm học bổng</option>
                  <option value="Hẹn gọi lại sau">Hẹn gọi lại sau</option>
                  <option value="Không nhấc máy">Không nhấc máy</option>
                  <option value="Đã nộp hồ sơ xét học bạ">Đã nộp hồ sơ xét học bạ</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Ghi chú chi tiết của Cán bộ tuyển sinh
                </label>
                <textarea
                  rows={3}
                  value={callNote}
                  onChange={(e) => setCallNote(e.target.value)}
                  placeholder="Ghi lại nội dung tư vấn, nguyện vọng của phụ huynh/thí sinh..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 font-medium text-xs sm:text-sm"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 rounded-lg bg-[#102f4d] hover:bg-[#0c243b] text-white font-bold text-xs sm:text-sm shadow-xs disabled:opacity-50"
                >
                  {actionLoading ? 'Đang lưu...' : 'Lưu kết quả tư vấn'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tiếp nhận Yêu cầu tư vấn mới từ Hotline / Trực tiếp */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="p-4 bg-[#102f4d] text-white flex items-center justify-between">
              <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-emerald-400" />
                Tiếp nhận yêu cầu tư vấn mới (Hotline / Trực tiếp)
              </h3>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateConsultation} className="p-5 space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Họ và tên thí sinh / phụ huynh <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Số điện thoại <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="0912345678"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email (nếu có)
                  </label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="thisinh@example.com"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tỉnh / Thành phố
                  </label>
                  <input
                    type="text"
                    value={newProvince}
                    onChange={(e) => setNewProvince(e.target.value)}
                    placeholder="Hà Nội"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Trường THPT
                </label>
                <input
                  type="text"
                  value={newHighSchool}
                  onChange={(e) => setNewHighSchool(e.target.value)}
                  placeholder="THPT Chuyên Chu Văn An..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Ngành học quan tâm
                  </label>
                  <select
                    value={newProgramId}
                    onChange={(e) => setNewProgramId(e.target.value ? Number(e.target.value) : '')}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                  >
                    {programs.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Phương thức xét tuyển
                  </label>
                  <select
                    value={newMethodId}
                    onChange={(e) => setNewMethodId(e.target.value ? Number(e.target.value) : '')}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                  >
                    {methods.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nội dung câu hỏi / Ghi chú tư vấn
                </label>
                <textarea
                  rows={3}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Ghi lại các thắc mắc của phụ huynh (học phí, cơ hội việc làm, học bổng...)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 font-medium text-xs sm:text-sm"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm shadow-xs disabled:opacity-50"
                >
                  {createLoading ? 'Đang lưu...' : 'Lưu yêu cầu tư vấn'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdmissionsManagementPage;
