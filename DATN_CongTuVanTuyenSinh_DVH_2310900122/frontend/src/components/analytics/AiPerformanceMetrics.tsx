import React from 'react';
import { 
  Zap, 
  CheckCircle2, 
  Clock, 
  Star, 
  Bot, 
  UserCheck, 
  HelpCircle,
  Cpu
} from 'lucide-react';

export interface AiMetricsData {
  avgLatencyMs: number;        // e.g. 1150ms
  ragAccuracyScore: number;    // e.g. 96.4%
  autoResolvedRate: number;    // e.g. 84.2%
  humanHandoffRate: number;    // e.g. 15.8%
  satisfactionCsat: number;    // e.g. 4.8 / 5.0
  totalTokensUsed: string;     // e.g. "1.42M"
  totalQueries: number;        // e.g. 28400
  unansweredQueries: number;   // e.g. 142
}

interface AiPerformanceMetricsProps {
  metrics?: Partial<AiMetricsData>;
}

const DEFAULT_METRICS: AiMetricsData = {
  avgLatencyMs: 1180,
  ragAccuracyScore: 96.8,
  autoResolvedRate: 84.5,
  humanHandoffRate: 15.5,
  satisfactionCsat: 4.85,
  totalTokensUsed: '1.85M',
  totalQueries: 34120,
  unansweredQueries: 89
};

export const AiPerformanceMetrics: React.FC<AiPerformanceMetricsProps> = ({
  metrics: userMetrics
}) => {
  const data: AiMetricsData = { ...DEFAULT_METRICS, ...userMetrics };

  const cards = [
    {
      title: 'Tốc độ phản hồi RAG TB',
      value: `${(data.avgLatencyMs / 1000).toFixed(2)}s`,
      badge: 'Cực nhanh',
      badgeColor: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      icon: <Clock className="w-5 h-5 text-blue-900" />,
      desc: 'Thời gian trích xuất vector & sinh câu trả lời'
    },
    {
      title: 'Độ chuẩn xác tri thức RAG',
      value: `${data.ragAccuracyScore}%`,
      badge: 'Độ tin cậy cao',
      badgeColor: 'text-blue-700 bg-blue-50 border-blue-200',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
      desc: 'Dựa trên trích dẫn Đề án tuyển sinh chính thức'
    },
    {
      title: 'Giải quyết tự động bởi AI',
      value: `${data.autoResolvedRate}%`,
      badge: `Chuyển cán bộ: ${data.humanHandoffRate}%`,
      badgeColor: 'text-indigo-700 bg-indigo-50 border-indigo-200',
      icon: <Bot className="w-5 h-5 text-indigo-600" />,
      desc: 'Thí sinh được giải đáp hoàn toàn tự động'
    },
    {
      title: 'Độ hài lòng thí sinh (CSAT)',
      value: `${data.satisfactionCsat} / 5.0`,
      badge: 'Xuất sắc',
      badgeColor: 'text-amber-700 bg-amber-50 border-amber-200',
      icon: <Star className="w-5 h-5 text-amber-500 fill-amber-500" />,
      desc: 'Đánh giá hữu ích từ hơn 6.500 phản hồi'
    }
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <div 
            key={i} 
            className="bg-white rounded-md border border-slate-200 p-4 shadow-xs flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <span className="text-xs font-medium text-slate-500">{c.title}</span>
              <div className="p-2 rounded bg-slate-50 border border-slate-100">
                {c.icon}
              </div>
            </div>

            <div>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-2xl font-bold text-slate-900">{c.value}</span>
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${c.badgeColor}`}>
                  {c.badge}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">{c.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Dải thông tin bổ sung phụ trợ */}
      <div className="bg-slate-50 border border-slate-200 rounded-md p-3 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-slate-500" />
          <span>Tổng số lượt truy vấn: <strong className="text-slate-900">{data.totalQueries.toLocaleString('vi-VN')}</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-500" />
          <span>Tổng token tiêu thụ: <strong className="text-slate-900">{data.totalTokensUsed} tokens</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-rose-500" />
          <span>Câu hỏi chưa có tri thức: <strong className="text-rose-600">{data.unansweredQueries} câu</strong></span>
        </div>
      </div>
    </div>
  );
};
