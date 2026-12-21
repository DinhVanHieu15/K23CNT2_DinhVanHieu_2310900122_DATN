import React from 'react';
import { ShieldCheck, Shield, GraduationCap, Edit, User, Crown } from 'lucide-react';
import { UserRole } from '../../types';

interface UserRoleBadgeProps {
  role?: string;
  size?: 'xs' | 'sm' | 'md';
  showIcon?: boolean;
}

export const ROLE_CONFIGS: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  super_admin: {
    label: 'Super Admin',
    color: 'bg-purple-50 text-purple-800 border-purple-200',
    icon: <Crown className="w-3 h-3 text-purple-700" />
  },
  admin: {
    label: 'Quản trị viên',
    color: 'bg-blue-50 text-blue-900 border-blue-200',
    icon: <ShieldCheck className="w-3 h-3 text-blue-900" />
  },
  staff_admissions: {
    label: 'Cán bộ tuyển sinh',
    color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: <Shield className="w-3 h-3 text-emerald-700" />
  },
  admissions_officer: {
    label: 'Cán bộ tuyển sinh',
    color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: <Shield className="w-3 h-3 text-emerald-700" />
  },
  editor: {
    label: 'Biên tập viên',
    color: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: <Edit className="w-3 h-3 text-amber-700" />
  },
  candidate: {
    label: 'Thí sinh / Phụ huynh',
    color: 'bg-sky-50 text-sky-800 border-sky-200',
    icon: <GraduationCap className="w-3 h-3 text-sky-700" />
  },
  user: {
    label: 'Thí sinh',
    color: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: <User className="w-3 h-3 text-slate-600" />
  }
};

export const UserRoleBadge: React.FC<UserRoleBadgeProps> = ({
  role = 'candidate',
  size = 'xs',
  showIcon = true
}) => {
  const normalizedRole = role.toLowerCase().replace(/[-\s]/g, '_');
  const config = ROLE_CONFIGS[normalizedRole] || {
    label: role,
    color: 'bg-slate-50 text-slate-700 border-slate-200',
    icon: <User className="w-3 h-3 text-slate-500" />
  };

  const sizeClass = {
    xs: 'px-1.5 py-0.5 text-[10px]',
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs'
  }[size];

  return (
    <span
      className={`inline-flex items-center gap-1 font-semibold rounded border ${config.color} ${sizeClass}`}
    >
      {showIcon && config.icon}
      <span>{config.label}</span>
    </span>
  );
};
