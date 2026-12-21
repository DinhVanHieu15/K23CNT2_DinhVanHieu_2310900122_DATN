import React from 'react';
import { 
  X, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  ShieldCheck, 
  GraduationCap, 
  CreditCard, 
  Clock, 
  FileText, 
  ExternalLink,
  Lock,
  Unlock
} from 'lucide-react';
import { UserProfile } from '../../types';
import { UserRoleBadge } from './UserRoleBadge';
import { UserStatusBadge } from './UserStatusBadge';

interface UserDetailDrawerProps {
  isOpen: boolean;
  user: UserProfile | null;
  onClose: () => void;
  onToggleLock?: (userId: string, currentLocked: boolean) => void;
}

export const UserDetailDrawer: React.FC<UserDetailDrawerProps> = ({
  isOpen,
  user,
  onClose,
  onToggleLock
}) => {
  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-md w-full flex pl-10">
        <div className="w-full bg-white shadow-2xl flex flex-col border-l border-slate-200">
          {/* Header */}
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Chi tiết tài khoản & hồ sơ
            </span>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded hover:bg-slate-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6 text-xs text-slate-700">
            {/* User Hero Banner */}
            <div className="flex items-center gap-4 p-4 rounded-lg bg-blue-50/40 border border-blue-100">
              <img
                src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
                alt={user.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm ring-2 ring-blue-900/20 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <h4 className="font-bold text-slate-900 text-base truncate">
                  {user.name || 'Chưa cập nhật tên'}
                </h4>
                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                  <UserRoleBadge role={user.role} />
                  <UserStatusBadge status="active" />
                </div>
              </div>
            </div>

            {/* Thông tin liên hệ */}
            <div className="space-y-3">
              <h5 className="font-semibold text-slate-900 text-xs uppercase tracking-wider text-slate-400">
                Thông tin liên hệ
              </h5>
              <div className="space-y-2 bg-slate-50 p-3.5 rounded border border-slate-100">
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-slate-600">Email:</span>
                  <strong className="text-slate-900 font-medium truncate">{user.email}</strong>
                </div>

                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-slate-600">Số điện thoại:</span>
                  <strong className="text-slate-900 font-medium">
                    {user.phone || 'Chưa cập nhật'}
                  </strong>
                </div>

                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-slate-600">Địa chỉ:</span>
                  <span className="text-slate-900 truncate">
                    {user.address || user.province || 'Chưa cập nhật'}
                  </span>
                </div>
              </div>
            </div>

            {/* Hồ sơ học tập & tuyển sinh (nếu là Thí sinh) */}
            <div className="space-y-3">
              <h5 className="font-semibold text-slate-900 text-xs uppercase tracking-wider text-slate-400">
                Thông tin học tập THPT
              </h5>
              <div className="space-y-2 bg-slate-50 p-3.5 rounded border border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Số CCCD / Định danh:</span>
                  <span className="font-mono font-medium text-slate-900">
                    {user.identity_card || user.identityCard || 'Chưa khai báo'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Trường THPT:</span>
                  <span className="font-medium text-slate-900 truncate max-w-[200px]">
                    {user.high_school || user.highSchool || 'Chưa khai báo'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Năm tốt nghiệp:</span>
                  <span className="font-medium text-slate-900">
                    {user.graduation_year || user.graduationYear || '2026'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Khu vực ưu tiên:</span>
                  <span className="font-medium text-slate-900">
                    {user.priority_area || user.priorityArea || 'KV3'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded transition-colors"
            >
              Đóng
            </button>
            {onToggleLock && (
              <button
                type="button"
                onClick={() => onToggleLock(user.id, false)}
                className="px-3 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded flex items-center gap-1.5 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" /> Khóa tài khoản
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
