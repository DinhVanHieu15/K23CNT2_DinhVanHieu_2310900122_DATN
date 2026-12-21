import React from 'react';
import { Users, MessageSquare, UserCheck, Award, ArrowDown, ChevronRight, TrendingUp } from 'lucide-react';

export interface FunnelStage {
  id: string;
  label: string;
  count: number;
  sublabel: string;
  color: string;
  icon: React.ReactNode;
}

interface AdmissionsFunnelChartProps {
  stages?: FunnelStage[];
  title?: string;
  academicYear?: string | number;
}

const DEFAULT_STAGES: FunnelStage[] = [
  {
    id: 'visits',
    label: 'Lượt tiếp cận cổng tuyển sinh',
    count: 24500,
    sublabel: 'Thí sinh & phụ huynh truy cập cổng',
    color: '#102f4d',
    icon: <Users className="w-4 h-4 text-white" />
  },
  {
    id: 'chat_rag',
    label: 'Tương tác Chatbot AI RAG',
    count: 14200,
    sublabel: 'Thí sinh đặt câu hỏi & tra cứu chỉ tiêu',
    color: '#1d4ed8',
    icon: <MessageSquare className="w-4 h-4 text-white" />
  },
  {
    id: 'consultations',
    label: 'Đăng ký nhận tư vấn chuyên sâu',
    count: 6850,
    sublabel: 'Thí sinh để lại thông tin xét tuyển',
    color: '#0284c7',
    icon: <UserCheck className="w-4 h-4 text-white" />
  },
  {
    id: 'applications',
    label: 'Nộp hồ sơ xét tuyển online',
    count: 3420,
    sublabel: 'Hồ sơ học bạ & điểm thi chính thức',
    color: '#059669',
    icon: <TrendingUp className="w-4 h-4 text-white" />
  },
  {
    id: 'enrolled',
    label: 'Xác nhận nhập học thành công',
    count: 1850,
    sublabel: 'Tân sinh viên K23 hoàn tất thủ tục',
    color: '#7c3aed',
    icon: <Award className="w-4 h-4 text-white" />
  }
];

export const AdmissionsFunnelChart: React.FC<AdmissionsFunnelChartProps> = ({
  stages = DEFAULT_STAGES,
  title = 'Phễu chuyển đổi tuyển sinh',
  academicYear = '2026'
}) => {
  const maxCount = stages.length > 0 ? stages[0].count : 1;

  return (
    <div className="bg-white rounded-md border border-slate-200 p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-slate-900 text-base">{title}</h3>
            <span className="px-2 py-0.5 text-xs font-semibold bg-blue-50 text-blue-900 rounded border border-blue-200">
              Mùa tuyển sinh {academicYear}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo dõi hành trình từ lúc thí sinh quan tâm đến khi trở thành tân sinh viên
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs text-slate-500">Tỷ lệ chuyển đổi tổng thể: </span>
          <span className="font-bold text-emerald-600 text-sm">
            {stages.length >= 2 ? ((stages[stages.length - 1].count / stages[0].count) * 100).toFixed(1) : 0}%
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {stages.map((stage, idx) => {
          const percentageOfTotal = ((stage.count / maxCount) * 100).toFixed(1);
          const prevStage = idx > 0 ? stages[idx - 1] : null;
          const dropOffRate = prevStage
            ? (((prevStage.count - stage.count) / prevStage.count) * 100).toFixed(1)
            : null;
          const stageConvRate = prevStage
            ? ((stage.count / prevStage.count) * 100).toFixed(1)
            : null;

          return (
            <div key={stage.id} className="relative group">
              {idx > 0 && (
                <div className="flex items-center gap-2 my-1 pl-8 text-[11px] text-slate-400">
                  <ArrowDown className="w-3 h-3 text-slate-400" />
                  <span>Chuyển tiếp bước sau: <strong className="text-slate-700 font-semibold">{stageConvRate}%</strong></span>
                  <span className="text-slate-300">|</span>
                  <span className="text-rose-500">Hao hụt: {dropOffRate}%</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded bg-slate-50 border border-slate-100 hover:border-slate-300 hover:bg-slate-100/70 transition-colors">
                <div 
                  className="w-8 h-8 rounded flex items-center justify-center shrink-0 shadow-xs"
                  style={{ backgroundColor: stage.color }}
                >
                  {stage.icon}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-semibold text-slate-800 truncate">
                      {stage.label}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm font-bold text-slate-900">
                        {stage.count.toLocaleString('vi-VN')}
                      </span>
                      <span className="text-xs text-slate-400">
                        ({percentageOfTotal}%)
                      </span>
                    </div>
                  </div>

                  {/* Thanh tiến trình chiều ngang */}
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${percentageOfTotal}%`,
                        backgroundColor: stage.color
                      }}
                    />
                  </div>

                  <p className="text-[11px] text-slate-500 mt-1">
                    {stage.sublabel}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
