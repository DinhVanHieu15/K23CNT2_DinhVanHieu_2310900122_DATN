import React, { useEffect, useState } from 'react';
import { 
  TrendingUp, 
  MapPin, 
  GraduationCap, 
  Star, 
  ListChecks, 
  RefreshCw, 
  AlertCircle,
  BarChart3,
  PieChart
} from 'lucide-react';
import { apiService } from '../../services/api';
import { 
  AdmissionsFunnelChart, 
  MajorInterestDistribution, 
  AiPerformanceMetrics 
} from '../../components/analytics';

export const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const res = await apiService.getAdminAnalytics();
      setData(res);
    } catch (error) {
      console.error('Lỗi khi tải dữ liệu phân tích:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-500 text-xs">
        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-600" />
        Đang phân tích và tổng hợp số liệu tuyển sinh thời gian thực...
      </div>
    );
  }

  const { byProvince = [], byHighSchool = [], ratingDistribution = [], byAdmissionMethod = [] } = data || {};

  const totalProvincesSum = byProvince.reduce((acc: number, curr: any) => acc + (Number(curr.count) || 0), 0) || 1;
  const totalMethodsSum = byAdmissionMethod.reduce((acc: number, curr: any) => acc + (Number(curr.count) || 0), 0) || 1;

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#102f4d] dark:text-slate-100 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-indigo-600" />
            <span>Phân Tích & Báo Cáo Tuyển Sinh Thực Tế</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Thống kê nguồn thí sinh tiềm năng theo địa bàn địa lý, trường trung học phổ thông và phương thức xét tuyển.
          </p>
        </div>

        <button
          onClick={loadAnalytics}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-50 transition shadow-xs self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Làm mới số liệu</span>
        </button>
      </div>

      {/* KPI Hiệu năng Chatbot AI RAG Tuyển sinh */}
      <AiPerformanceMetrics />

      {/* Phễu Tuyển sinh & Mức độ quan tâm ngành học */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AdmissionsFunnelChart />
        <MajorInterestDistribution />
      </div>

      {/* Grid of Analytics Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Địa bàn Tỉnh / Thành phố */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-[#102f4d] dark:text-slate-100">
                Phân Bố Thí Sinh Theo Địa Bàn (Tỉnh/Thành Phố)
              </h2>
            </div>
            <span className="text-[10px] font-semibold text-slate-400">Top 8 khu vực</span>
          </div>

          <div className="mt-4 space-y-3">
            {byProvince.length > 0 ? (
              byProvince.map((item: any, idx: number) => {
                const count = Number(item.count) || 0;
                const percent = Math.round((count / totalProvincesSum) * 100);
                return (
                  <div key={idx} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{item.label}</span>
                      <span className="font-mono font-bold text-[#102f4d] dark:text-indigo-400">
                        {count} thí sinh ({percent}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full"
                        style={{ width: `${Math.max(percent, 5)}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">Chưa có dữ liệu tỉnh thành từ hồ sơ tư vấn.</p>
            )}
          </div>
        </div>

        {/* Card 2: Nguồn Trường THPT */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-[#102f4d] dark:text-slate-100">
                Trường THPT Có Lượng Hồ Sơ Quan Tâm Lớn Nhất
              </h2>
            </div>
            <span className="text-[10px] font-semibold text-slate-400">Dữ liệu hồ sơ</span>
          </div>

          <div className="mt-4 space-y-3">
            {byHighSchool.length > 0 ? (
              byHighSchool.map((item: any, idx: number) => {
                const count = Number(item.count) || 0;
                return (
                  <div key={idx} className="flex items-center justify-between p-2.5 rounded bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[70%]">
                      {item.label}
                    </span>
                    <span className="font-mono font-bold text-indigo-600 px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                      {count} hồ sơ
                    </span>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">Chưa có dữ liệu trường THPT.</p>
            )}
          </div>
        </div>

        {/* Card 3: Phân Bố Theo Phương Thức Tuyển Sinh */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-[#102f4d] dark:text-slate-100">
                Tỷ Trọng Phương Thức Xét Tuyển Thí Sinh Lựa Chọn
              </h2>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {byAdmissionMethod.length > 0 ? (
              byAdmissionMethod.map((item: any, idx: number) => {
                const count = Number(item.count) || 0;
                const percent = Math.round((count / totalMethodsSum) * 100);
                return (
                  <div key={idx} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{item.label}</span>
                      <span className="font-mono font-bold text-[#102f4d] dark:text-indigo-400">
                        {count} lượt ({percent}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#102f4d] dark:bg-indigo-500 rounded-full"
                        style={{ width: `${Math.max(percent, 5)}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">Chưa có dữ liệu phương thức.</p>
            )}
          </div>
        </div>

        {/* Card 4: Mức Độ Hài Lòng Chatbot AI */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
              <h2 className="text-sm font-bold text-[#102f4d] dark:text-slate-100">
                Khảo Sát Đánh Giá Chất Lượng Phản Hồi Chatbot (1 - 5 Sao)
              </h2>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {[5, 4, 3, 2, 1].map((star) => {
              const found = ratingDistribution.find((r: any) => Number(r.rating) === star);
              const count = found ? Number(found.count) : 0;
              return (
                <div key={star} className="flex items-center gap-3 text-xs">
                  <div className="flex items-center gap-1 w-16 shrink-0 font-bold text-slate-700 dark:text-slate-300">
                    <span>{star}</span>
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                  </div>
                  <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all"
                      style={{ width: `${count > 0 ? Math.min(100, count * 20) : 0}%` }}
                    ></div>
                  </div>
                  <span className="w-12 text-right font-mono font-bold text-slate-500">
                    {count} lượt
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
