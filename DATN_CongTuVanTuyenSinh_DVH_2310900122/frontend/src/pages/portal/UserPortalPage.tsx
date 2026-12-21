import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  GraduationCap, 
  FileText, 
  Sparkles, 
  User, 
  LogOut, 
  Clock, 
  CheckCircle2, 
  Phone, 
  Mail, 
  PlusCircle, 
  ShieldCheck,
  AlertCircle,
  Key,
  Home,
  Camera,
  Upload,
  Calendar,
  MapPin,
  CreditCard,
  Building2,
  Award,
  X,
  Send,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { apiService } from '../../services/api';
import { UserProfile, Program, AdmissionMethod } from '../../types';

export const UserPortalPage: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<'consultations' | 'profile'>('consultations');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [consultations, setConsultations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Profile Form States
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [identityCard, setIdentityCard] = useState('');
  const [province, setProvince] = useState('');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');
  const [highSchool, setHighSchool] = useState('');
  const [graduationYear, setGraduationYear] = useState<number>(2026);
  const [priorityArea, setPriorityArea] = useState('KV3');
  const [priorityGroup, setPriorityGroup] = useState('Không');

  // Password Change States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // UI feedback states
  const [updateMsg, setUpdateMsg] = useState('');
  const [updateError, setUpdateError] = useState('');
  const [updating, setUpdating] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Modal Nộp thêm hồ sơ mới
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [methods, setMethods] = useState<AdmissionMethod[]>([]);
  const [selectedProgramId, setSelectedProgramId] = useState<number | 'other'>(1);
  const [customProgramName, setCustomProgramName] = useState('');
  const [selectedMethodId, setSelectedMethodId] = useState<number>(1);
  const [applyScore, setApplyScore] = useState('');
  const [applyNotes, setApplyNotes] = useState('');
  const [applyLoading, setApplyLoading] = useState(false);
  const [applySuccess, setApplySuccess] = useState('');

  // Tải dữ liệu ban đầu
  const loadUserData = async () => {
    try {
      const profile = await apiService.getCurrentUser();
      if (profile) {
        setUser(profile);
        setName(profile.name || '');
        setPhone(profile.phone || '');
        setAvatarUrl(profile.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150');
        setDob(profile.dob || '');
        setGender((profile.gender as any) || 'male');
        setIdentityCard(profile.identity_card || profile.identityCard || '');
        setProvince(profile.province || '');
        setDistrict(profile.district || '');
        setAddress(profile.address || '');
        setHighSchool(profile.high_school || profile.highSchool || '');
        setGraduationYear(profile.graduation_year || profile.graduationYear || 2026);
        setPriorityArea(profile.priority_area || profile.priorityArea || 'KV3');
        setPriorityGroup(profile.priority_group || profile.priorityGroup || 'Không');

        // Cập nhật lại local cache
        localStorage.setItem('user', JSON.stringify(profile));
      }
    } catch {
      // Fallback lấy từ localStorage
      const rawUser = localStorage.getItem('user');
      if (rawUser) {
        try {
          const u = JSON.parse(rawUser);
          setUser(u);
          setName(u.name || '');
          setPhone(u.phone || '');
          setAvatarUrl(u.avatar || '');
        } catch {}
      }
    }
  };

  const loadConsultations = async () => {
    setLoading(true);
    try {
      const list = await apiService.getMyConsultations();
      setConsultations(list || []);
    } catch (err) {
      console.error('Lỗi tải danh sách hồ sơ:', err);
      setConsultations([]);
    } finally {
      setLoading(false);
    }
  };

  const loadCatalog = async () => {
    try {
      const [progs, meths] = await Promise.all([
        apiService.getPrograms(),
        apiService.getAdmissionMethods()
      ]);
      setPrograms(progs || []);
      setMethods(meths || []);
      if (progs && progs.length > 0) setSelectedProgramId(progs[0].id);
      if (meths && meths.length > 0) setSelectedMethodId(meths[0].id);
    } catch (e) {
      console.error('Lỗi tải danh mục ngành:', e);
    }
  };

  useEffect(() => {
    loadUserData();
    loadConsultations();
    loadCatalog();
  }, []);

  // Xử lý đăng xuất an toàn 100%
  const handleLogout = async () => {
    try {
      await apiService.logout();
    } catch {}
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.clear();
    navigate('/login', { replace: true });
  };

  // Xử lý upload ảnh đại diện từ file / album ảnh điện thoại hoặc máy tính
  const handleAvatarFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Kiểm tra định dạng và dung lượng (< 5MB)
    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chỉ chọn tệp hình ảnh (JPG, PNG, WebP)!');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Dung lượng ảnh không được vượt quá 5MB.');
      return;
    }

    setUploadingAvatar(true);
    setUpdateMsg('');
    setUpdateError('');

    try {
      // Đọc file thành Base64 Data URL để preview tức thì và gửi lên server
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result as string;
        setAvatarUrl(base64Data);

        try {
          const res = await apiService.uploadAvatar(file);
          const finalUrl = res.avatarUrl || base64Data;
          setAvatarUrl(finalUrl);

          // Cập nhật state user
          if (user) {
            const updated = { ...user, avatar: finalUrl };
            setUser(updated);
            localStorage.setItem('user', JSON.stringify(updated));
          }
          setUpdateMsg('Ảnh đại diện đã được cập nhật thành công!');
          setTimeout(() => setUpdateMsg(''), 4000);
        } catch {
          // Nếu upload multipart lỗi, lưu qua base64 profile
          await apiService.updateProfile({ avatar: base64Data });
          setUpdateMsg('Ảnh đại diện đã được lưu vào hồ sơ cá nhân!');
          setTimeout(() => setUpdateMsg(''), 4000);
        } finally {
          setUploadingAvatar(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      setUpdateError('Không thể tải ảnh lên. Vui lòng thử lại.');
      setUploadingAvatar(false);
    }
  };

  // Cập nhật toàn bộ thông tin cá nhân
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdateMsg('');
    setUpdateError('');

    if (newPassword && newPassword !== confirmPassword) {
      setUpdateError('Mật khẩu xác nhận không trùng khớp.');
      return;
    }
    if (newPassword && newPassword.length < 8) {
      setUpdateError('Mật khẩu mới phải từ 8 ký tự trở lên.');
      return;
    }

    setUpdating(true);

    try {
      const res = await apiService.updateProfile({
        name,
        phone,
        avatar: avatarUrl,
        dob,
        gender,
        identityCard,
        province,
        district,
        address,
        highSchool,
        graduationYear: Number(graduationYear),
        priorityArea,
        priorityGroup,
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined
      });

      if (res.success) {
        setUpdateMsg('Cập nhật hồ sơ cá nhân thành công!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        if (res.data) {
          const updated = { ...user, ...res.data };
          setUser(updated);
          localStorage.setItem('user', JSON.stringify(updated));
        }
        setTimeout(() => setUpdateMsg(''), 4000);
      } else {
        setUpdateError(res.message || 'Cập nhật thất bại.');
      }
    } catch (err: any) {
      setUpdateError(err.response?.data?.message || 'Có lỗi xảy ra khi cập nhật hồ sơ.');
    } finally {
      setUpdating(false);
    }
  };

  // Nộp thêm hồ sơ xét tuyển ngành mới từ modal
  const handleApplyNewProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyLoading(true);
    setApplySuccess('');

    let finalProgramId: number | undefined = undefined;
    let noteContent = applyNotes.trim();

    if (selectedProgramId === 'other') {
      if (!customProgramName.trim()) {
        alert('Vui lòng nhập tên ngành bạn muốn đăng ký!');
        setApplyLoading(false);
        return;
      }
      noteContent = `[Nguyện vọng ngành tự chọn: ${customProgramName.trim()}] ${noteContent}`.trim();
    } else {
      finalProgramId = Number(selectedProgramId);
    }

    if (applyScore.trim()) {
      noteContent = `[Điểm xét tuyển ước tính: ${applyScore.trim()} điểm] ${noteContent}`.trim();
    }

    try {
      const res = await apiService.submitConsultation({
        candidateName: name || user?.name || 'Thí sinh',
        candidatePhone: phone || user?.phone || '0988888888',
        candidateEmail: user?.email,
        province: province || 'Hà Nội',
        highSchool: highSchool || 'THPT',
        interestedProgramId: finalProgramId,
        interestedMethodId: selectedMethodId,
        notes: noteContent || 'Thí sinh nộp hồ sơ xét tuyển từ Cổng thông tin'
      });

      if (res.success) {
        setApplySuccess('Nộp thêm hồ sơ xét tuyển thành công!');
        setTimeout(() => {
          setApplySuccess('');
          setApplyModalOpen(false);
          setCustomProgramName('');
          setApplyScore('');
          setApplyNotes('');
          loadConsultations();
        }, 1500);
      } else {
        alert(res.message || 'Không thể gửi hồ sơ.');
      }
    } catch (e: any) {
      alert(e.response?.data?.message || 'Lỗi khi gửi hồ sơ xét tuyển.');
    } finally {
      setApplyLoading(false);
    }
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">Đang chờ xử lý</span>;
      case 'in_progress':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800">Cán bộ đang tư vấn</span>;
      case 'contacted':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800">Đã tư vấn / Hợp lệ</span>;
      case 'enrolled':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">Đã trúng tuyển / Nhập học</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-800">{status}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 flex flex-col">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-lg bg-[#102f4d] text-white flex items-center justify-center font-bold shadow-xs">
                <GraduationCap className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <div className="font-extrabold text-slate-900 text-base leading-none">
                  ĐẠI HỌC DATNDVH
                </div>
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">
                  Cổng thông tin Thí sinh
                </div>
              </div>
            </Link>

            {/* Nút Quay lại trang chủ */}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 text-xs font-bold transition-colors"
              title="Quay lại Trang chủ Đại học DATNDVH"
            >
              <Home className="w-3.5 h-3.5 text-[#102f4d]" />
              <span>Về trang chủ</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/chat"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-indigo-50 text-indigo-700 font-bold text-xs hover:bg-indigo-100 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Hỏi Chatbot AI
            </Link>

            {/* Thông tin tài khoản góc phải */}
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-50 px-3 py-1.5 rounded-md border border-slate-200">
              <img 
                src={avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} 
                alt="Avatar" 
                className="w-5 h-5 rounded-full object-cover border border-slate-300"
              />
              <span className="max-w-[140px] truncate">{user?.name || user?.email}</span>
            </div>

            {/* Nút Đăng xuất rõ ràng có label */}
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold transition-colors cursor-pointer border border-rose-200"
              title="Đăng xuất khỏi hệ thống"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          
          {/* Welcome Banner */}
          <div className="bg-gradient-to-r from-[#102f4d] via-blue-900 to-indigo-950 text-white rounded-xl p-6 sm:p-8 mb-8 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="inline-block px-2.5 py-0.5 rounded-full bg-blue-800/80 text-amber-300 text-[11px] font-bold uppercase tracking-wider mb-2">
                Năm học 2026 - 2027
              </div>
              <h1 className="text-xl sm:text-2xl font-black">
                Xin chào, {name || user?.name || 'Thí sinh'}!
              </h1>
              <p className="text-xs text-slate-300 mt-1 max-w-xl">
                Theo dõi tiến trình hồ sơ xét tuyển, chính sách học bổng và cập nhật thông tin cá nhân đầy đủ để hoàn thiện thủ tục nhập học tại Đại học DATNDVH.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setApplyModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase shadow-md transition-colors shrink-0 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" /> Nộp thêm hồ sơ ngành mới
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-200 mb-6 gap-6">
            <button
              type="button"
              onClick={() => setActiveTab('consultations')}
              className={`pb-3 text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'consultations'
                  ? 'border-b-2 border-[#102f4d] text-[#102f4d]'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <FileText className="w-4 h-4" /> Hồ sơ xét tuyển của tôi ({consultations.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`pb-3 text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'profile'
                  ? 'border-b-2 border-[#102f4d] text-[#102f4d]'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <User className="w-4 h-4" /> Hồ sơ cá nhân & Thông tin thí sinh
            </button>
          </div>

          {/* TAB 1: DANH SÁCH HỒ SƠ XÉT TUYỂN */}
          {activeTab === 'consultations' && (
            <div className="space-y-4">
              {loading ? (
                <div className="py-16 text-center text-slate-500 text-sm flex items-center justify-center gap-2">
                  <RefreshCw className="w-5 h-5 animate-spin text-[#102f4d]" />
                  Đang tải danh sách hồ sơ...
                </div>
              ) : consultations.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-blue-50 text-[#102f4d] flex items-center justify-center mx-auto">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">Bạn chưa có hồ sơ đăng ký xét tuyển nào</h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                    Hãy nộp hồ sơ xét tuyển học bạ hoặc điểm thi THPT ngay hôm nay để nhận thông báo xét học bổng sớm nhất từ nhà trường.
                  </p>
                  <button
                    type="button"
                    onClick={() => setApplyModalOpen(true)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-[#102f4d] hover:bg-[#0c243b] text-white font-bold text-xs uppercase transition-colors"
                  >
                    <PlusCircle className="w-4 h-4" /> Đăng ký xét tuyển ngay
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {consultations.map((c) => (
                    <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-mono text-xs font-bold text-[#102f4d] bg-blue-50 px-2 py-0.5 rounded-sm">
                            Mã hồ sơ: #{c.id}
                          </span>
                          {renderStatusBadge(c.status)}
                        </div>

                        <h3 className="font-extrabold text-base text-slate-900 mb-1">
                          Ngành: {c.program_name || 'Ngành đăng ký'}
                        </h3>

                        <div className="text-xs text-slate-500 mb-4">
                          Phương thức: <span className="font-semibold text-slate-700">{c.method_name || 'Xét học bạ THPT'}</span>
                        </div>

                        <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-xs text-slate-600 space-y-1 mb-4">
                          <div><strong>Họ tên thí sinh:</strong> {c.candidate_name}</div>
                          <div><strong>Số điện thoại:</strong> {c.candidate_phone}</div>
                          {c.high_school && <div><strong>Trường THPT:</strong> {c.high_school}</div>}
                          {c.notes && (
                            <div className="text-slate-500 italic mt-1 pt-1 border-t border-slate-200/60">
                              <strong>Ghi chú:</strong> "{c.notes}"
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                        <span>Ngày gửi: {new Date(c.created_at).toLocaleDateString('vi-VN')}</span>
                        <span className="text-[#102f4d] font-bold flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> Cam kết phản hồi trong 24h
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: HỒ SƠ CÁ NHÂN VỚI ĐẦY ĐỦ THÔNG TIN & UPLOAD ẢNH */}
          {activeTab === 'profile' && (
            <div className="max-w-4xl mx-auto space-y-6">
              
              {updateMsg && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>{updateMsg}</span>
                </div>
              )}

              {updateError && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>{updateError}</span>
                </div>
              )}

              <form onSubmit={handleUpdateProfile} className="space-y-6">
                
                {/* 1. KHU VỰC CẬP NHẬT ẢNH ĐẠI DIỆN */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                    <Camera className="w-4 h-4 text-[#102f4d]" /> 1. Ảnh đại diện thí sinh (Avatar)
                  </h3>

                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="relative group">
                      <img
                        src={avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                        alt="Ảnh đại diện"
                        className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-white shadow-md ring-2 ring-slate-200"
                      />
                      {uploadingAvatar && (
                        <div className="absolute inset-0 bg-slate-900/60 rounded-full flex items-center justify-center">
                          <RefreshCw className="w-6 h-6 text-white animate-spin" />
                        </div>
                      )}
                    </div>

                    <div className="space-y-3 text-center sm:text-left">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">Tải ảnh hồ sơ thí sinh</h4>
                        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                          Chọn ảnh từ máy tính hoặc album ảnh trên điện thoại di động (Hỗ trợ định dạng JPG, PNG, WebP dưới 5MB).
                        </p>
                      </div>

                      {/* Hidden File Input */}
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={handleAvatarFileSelect}
                        className="hidden"
                      />

                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploadingAvatar}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#102f4d] hover:bg-[#0c243b] text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Tải ảnh từ máy tính / Album điện thoại</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setAvatarUrl('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150')}
                          className="px-3 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 text-xs font-semibold transition-colors"
                        >
                          Ảnh mẫu mặc định
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. THÔNG TIN CÁ NHÂN CƠ BẢN */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                    <User className="w-4 h-4 text-[#102f4d]" /> 2. Thông tin cá nhân & Liên hệ
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Địa chỉ Email <span className="text-slate-400 font-normal">(Cố định làm tên đăng nhập)</span>
                      </label>
                      <input
                        type="email"
                        disabled
                        value={user?.email || ''}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Họ và tên thí sinh <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nguyễn Văn A"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Số điện thoại liên hệ <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0912345678"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Số CMND / CCCD <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={identityCard}
                        onChange={(e) => setIdentityCard(e.target.value)}
                        placeholder="001208012345"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Ngày sinh thí sinh
                      </label>
                      <input
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Giới tính
                      </label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value as any)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                      >
                        <option value="male">Nam</option>
                        <option value="female">Nữ</option>
                        <option value="other">Khác</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 3. THÔNG TIN HỘ KHẨU & ĐỊA CHỈ */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                    <MapPin className="w-4 h-4 text-[#102f4d]" /> 3. Hộ khẩu thường trú & Địa chỉ nhận giấy báo
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Tỉnh / Thành phố
                      </label>
                      <input
                        type="text"
                        value={province}
                        onChange={(e) => setProvince(e.target.value)}
                        placeholder="Hà Nội, Hải Dương, Bắc Ninh..."
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Quận / Huyện / Thị xã
                      </label>
                      <input
                        type="text"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        placeholder="Quận Cầu Giấy, Huyện Gia Lâm..."
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">
                        Địa chỉ thường trú chi tiết (Số nhà, ngõ, đường, phường/xã)
                      </label>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Số 128 Đường Quang Trung, Phường Quang Trung..."
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. HỌC VẤN THPT & ƯU TIÊN TUYỂN SINH */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                    <GraduationCap className="w-4 h-4 text-[#102f4d]" /> 4. Thông tin học tập THPT & Ưu tiên tuyển sinh
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Trường THPT lớp 12 đã theo học
                      </label>
                      <input
                        type="text"
                        value={highSchool}
                        onChange={(e) => setHighSchool(e.target.value)}
                        placeholder="THPT Chuyên Chu Văn An..."
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Năm tốt nghiệp THPT
                      </label>
                      <select
                        value={graduationYear}
                        onChange={(e) => setGraduationYear(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                      >
                        <option value={2026}>2026 (Tốt nghiệp năm nay)</option>
                        <option value={2025}>2025 (Thí sinh tự do)</option>
                        <option value={2024}>2024</option>
                        <option value={2023}>2023</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Khu vực ưu tiên tuyển sinh
                      </label>
                      <select
                        value={priorityArea}
                        onChange={(e) => setPriorityArea(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                      >
                        <option value="KV1">KV1 (Khu vực 1 - Cộng 0.75 điểm)</option>
                        <option value="KV2-NT">KV2-NT (Khu vực 2 Nông thôn - Cộng 0.50 điểm)</option>
                        <option value="KV2">KV2 (Khu vực 2 Đô thị - Cộng 0.25 điểm)</option>
                        <option value="KV3">KV3 (Khu vực 3 - Không cộng điểm)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Đối tượng ưu tiên
                      </label>
                      <select
                        value={priorityGroup}
                        onChange={(e) => setPriorityGroup(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                      >
                        <option value="Không">Không thuộc diện ưu tiên</option>
                        <option value="ĐT 01">Đối tượng 01 (Dân tộc thiểu số, vùng khó khăn)</option>
                        <option value="ĐT 02">Đối tượng 02 (Công nhân trực tiếp)</option>
                        <option value="ĐT 03">Đối tượng 03 (Thương binh, bệnh binh)</option>
                        <option value="ĐT 04">Đối tượng 04 (Con liệt sĩ, con thương binh)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 5. ĐỔI MẬT KHẨU TÀI KHOẢN */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                    <Key className="w-4 h-4 text-[#102f4d]" /> 5. Đổi mật khẩu tài khoản (Để trống nếu không đổi)
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Mật khẩu hiện tại
                      </label>
                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Nhập nếu muốn đổi mật khẩu"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Mật khẩu mới (ít nhất 8 ký tự)
                      </label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Mật khẩu mới an toàn"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Xác nhận mật khẩu mới
                      </label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Nhập lại mật khẩu mới"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                      />
                    </div>
                  </div>
                </div>

                {/* NÚT LƯU THAY ĐỔI & QUAY LẠI TRANG CHỦ */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
                  <Link
                    to="/"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold transition-colors"
                  >
                    <Home className="w-4 h-4 text-[#102f4d]" />
                    Quay lại Trang chủ
                  </Link>

                  <button
                    type="submit"
                    disabled={updating}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-lg bg-[#102f4d] hover:bg-[#0c243b] text-white text-xs sm:text-sm font-black uppercase tracking-wider shadow-md hover:shadow-lg transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {updating ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Đang lưu hồ sơ...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        LƯU THAY ĐỔI HỒ SƠ
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>

      {/* MODAL NỘP THÊM HỒ SƠ XÉT TUYỂN NGÀNH MỚI */}
      {applyModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 my-8">
            <div className="p-5 bg-[#102f4d] text-white flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-amber-400" />
                  Nộp Thêm Hồ Sơ Xét Tuyển Ngành Mới 2026
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Đăng ký nguyện vọng ngành đào tạo và phương thức xét tuyển
                </p>
              </div>
              <button
                type="button"
                onClick={() => setApplyModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {applySuccess ? (
              <div className="p-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="text-base font-bold text-slate-900">{applySuccess}</h4>
                <p className="text-xs text-slate-500">Đang cập nhật danh sách hồ sơ của bạn...</p>
              </div>
            ) : (
              <form onSubmit={handleApplyNewProgram} className="p-6 space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Chọn Ngành học đăng ký xét tuyển <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={selectedProgramId}
                    onChange={(e) => {
                      const val = e.target.value === 'other' ? 'other' : Number(e.target.value);
                      setSelectedProgramId(val);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white font-medium focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                  >
                    {programs.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (Mã ngành: {p.code})
                      </option>
                    ))}
                    <option value="other">✨ Khác (Tự nhập ngành bạn muốn đăng ký)</option>
                  </select>
                </div>

                {/* Nếu chọn Ngành Khác -> Hiện Input tự nhập */}
                {selectedProgramId === 'other' && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg space-y-1">
                    <label className="block font-bold text-amber-900 text-xs">
                      Nhập tên ngành bạn muốn đăng ký <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customProgramName}
                      onChange={(e) => setCustomProgramName(e.target.value)}
                      placeholder="Ví dụ: Kỹ thuật Y sinh, Trí tuệ nhân tạo, Sư phạm Tiếng Anh..."
                      className="w-full px-3 py-2 rounded-md border border-amber-300 bg-white text-slate-900 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-medium"
                    />
                    <p className="text-[11px] text-amber-700">
                      Ban Tuyển sinh sẽ liên hệ và tư vấn lộ trình ngành học riêng cho bạn.
                    </p>
                  </div>
                )}

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Phương thức xét tuyển ưu tiên <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={selectedMethodId}
                    onChange={(e) => setSelectedMethodId(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white font-medium focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                  >
                    {methods.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.code} - {m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Điểm thi / Điểm học bạ ước tính (nếu có)
                  </label>
                  <input
                    type="text"
                    value={applyScore}
                    onChange={(e) => setApplyScore(e.target.value)}
                    placeholder="Ví dụ: Học bạ 24.5 điểm, hoặc Điểm THPT 22.0 điểm"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Ghi chú / Nguyện vọng xét học bổng
                  </label>
                  <textarea
                    rows={3}
                    value={applyNotes}
                    onChange={(e) => setApplyNotes(e.target.value)}
                    placeholder="Ghi rõ tổ hợp xét tuyển (A00, D01...), chứng chỉ ngoại ngữ IELTS nếu có..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#102f4d]"
                  />
                </div>

                <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setApplyModalOpen(false)}
                    className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 font-bold text-xs"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    type="submit"
                    disabled={applyLoading}
                    className="px-6 py-2.5 rounded-lg bg-[#102f4d] hover:bg-[#0c243b] text-white font-bold text-xs shadow-md transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {applyLoading ? 'Đang gửi hồ sơ...' : 'Xác nhận Nộp hồ sơ'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserPortalPage;