import React from 'react';

export type UserAccountStatus = 'active' | 'locked' | 'pending' | 'suspended';

interface UserStatusBadgeProps {
  status?: UserAccountStatus | string;
  size?: 'xs' | 'sm';
}

export const STATUS_CONFIG: Record<string, { label: string; dotColor: string; badgeColor: string }> = {
  active: {
    label: 'Đang hoạt động',
    dotColor: 'bg-emerald-500',
    badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200'
  },
  locked: {
    label: 'Đã khóa',
    dotColor: 'bg-rose-500',
    badgeColor: 'bg-rose-50 text-rose-800 border-rose-200'
  },
  inactive: {
    label: 'Đã khóa',
    dotColor: 'bg-rose-500',
    badgeColor: 'bg-rose-50 text-rose-800 border-rose-200'
  },
  pending: {
    label: 'Chờ kích hoạt',
    dotColor: 'bg-amber-500',
    badgeColor: 'bg-amber-50 text-amber-800 border-amber-200'
  },
  suspended: {
    label: 'Tạm đình chỉ',
    dotColor: 'bg-orange-500',
    badgeColor: 'bg-orange-50 text-orange-800 border-orange-200'
  }
};

export const UserStatusBadge: React.FC<UserStatusBadgeProps> = ({
  status = 'active',
  size = 'xs'
}) => {
  const normalized = (status || 'active').toLowerCase();
  const config = STATUS_CONFIG[normalized] || STATUS_CONFIG.active;

  const sizeClass = {
    xs: 'px-2 py-0.5 text-[10px]',
    sm: 'px-2.5 py-1 text-xs'
  }[size];

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded border ${config.badgeColor} ${sizeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotColor}`} />
      <span>{config.label}</span>
    </span>
  );
};
