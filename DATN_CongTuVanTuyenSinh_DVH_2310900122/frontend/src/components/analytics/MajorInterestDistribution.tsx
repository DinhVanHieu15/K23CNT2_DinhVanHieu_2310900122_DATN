import React from 'react';
import { BookOpen, TrendingUp, Sparkles, AlertCircle } from 'lucide-react';

export interface MajorInterestItem {
  id: string;
  name: string;
  code: string;
  facultyName: string;
  inquiryCount: number;
  applicationCount: number;
  quota: number;
  growthRate: number; // e.g. +18%
  badge?: 'hot' | 'normal' | 'nearly_full';
}

interface MajorInterestDistributionProps {
  majors?: MajorInterestItem[];
  title?: string;
  academicYear?: string | number;
}

const DEFAULT_MAJORS: MajorInterestItem[] = [
  {
    id: 'cntt',
    name: 'Công nghệ Thông tin',
    code: '7480201',
    facultyName: 'Khoa Công nghệ Thông tin',
    inquiryCount: 4820,
    applicationCount: 920,
    quota: 800,
    growthRate: 24.5,
    badge: 'hot'
  },
  {
    id: 'ai',
    name: 'Trí tuệ Nhân tạo & Khoa học Dữ liệu',
    code: '7480109',
    facultyName: 'Khoa Công nghệ Thông tin',
    inquiryCount: 3950,
    applicationCount: 680,
    quota: 500,
    growthRate: 35.2,
    badge: 'hot'
  },
  {
    id: 'qtkd',
    name: 'Quản trị Kinh doanh Số',
    code: '7340101',
    facultyName: 'Khoa Kinh tế & Quản trị',
    inquiryCount: 2980,
    applicationCount: 540,
    quota: 600,
    growthRate: 12.0,
    badge: 'normal'
  },
  {
    id: 'tkdh',
    name: 'Thiết kế Đồ họa & Đa phương tiện',
    code: '7210403',
    facultyName: 'Khoa Nghệ thuật & Truyền thông',
    inquiryCount: 2410,
    applicationCount: 460,
    quota: 400,
    growthRate: 18.6,
    badge: 'nearly_full'
  },
  {
    id: 'logistics',
    name: 'Logistics & Quản lý Chuỗi cung ứng',
    code: '7510605',
    facultyName: 'Khoa Kinh tế & Quản trị',
    inquiryCount: 1860,
    applicationCount: 320,
    quota: 350,
    growthRate: 9.4,
    badge: 'normal'
  }
];

export const MajorInterestDistribution: React.FC<MajorInterestDistributionProps> = ({
  majors = DEFAULT_MAJORS,
  title = 'Mức độ quan tâm theo ngành học',
  academicYear = '2026'
}) => {
  const maxInquiry = Math.max(...majors.map((m) => m.inquiryCount), 1);

  return (
    <div className="bg-white rounded-md border border-slate-200 p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-slate-900 text-base">{title}</h3>
            <span className="text-xs text-slate-500">Năm tuyển sinh {academicYear}</span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Xếp hạng theo số lượt thí sinh tra cứu chỉ tiêu, hỏi AI và nộp xét tuyển
          </p>
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {majors.map((major, idx) => {
          const percentOfMax = ((major.inquiryCount / maxInquiry) * 100).toFixed(0);
          const applicationVsQuota = ((major.applicationCount / major.quota) * 100).toFixed(0);

          return (
            <div key={major.id} className="py-3.5 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-800 hover:text-blue-900 cursor-pointer">
                        {major.name}
                      </span>
                      <span className="text-xs font-mono text-slate-400">({major.code})</span>

                      {major.badge === 'hot' && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 rounded flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" /> HOT
                        </span>
                      )}
                      {major.badge === 'nearly_full' && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 rounded flex items-center gap-1">
                          <AlertCircle className="w-2.5 h-2.5" /> Sắp đủ chỉ tiêu
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400">{major.facultyName}</span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="flex items-center gap-2 justify-end">
                    <span className="text-sm font-bold text-slate-900">
                      {major.inquiryCount.toLocaleString('vi-VN')}
                    </span>
                    <span className="text-xs text-emerald-600 font-semibold flex items-center">
                      <TrendingUp className="w-3 h-3 mr-0.5" /> +{major.growthRate}%
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {major.applicationCount} / {major.quota} chỉ tiêu ({applicationVsQuota}%)
                  </span>
                </div>
              </div>

              {/* Tiến trình mức độ quan tâm */}
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-blue-900 h-full rounded-full transition-all duration-300"
                  style={{ width: `${percentOfMax}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
