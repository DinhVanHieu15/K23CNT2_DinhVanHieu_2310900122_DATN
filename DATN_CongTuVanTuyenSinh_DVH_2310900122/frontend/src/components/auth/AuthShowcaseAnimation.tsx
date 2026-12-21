import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, FileText, ShieldCheck, PhoneCall } from 'lucide-react';

const highlights = [
  {
    q: 'Điểm chuẩn ngành Trí tuệ Nhân tạo (AI) năm 2026?',
    doc: 'Đề án Tuyển sinh 2026 — Điểm sàn 20.50 • Chỉ tiêu 120 SV'
  },
  {
    q: 'Học phí ngành Công nghệ Thông tin có ổn định không?',
    doc: 'Quy định Học phí 2026 — 16.500.000đ/kỳ • Cam kết lộ trình'
  },
  {
    q: 'Điều kiện nhận Học bổng 100% Khát vọng DATNDVH?',
    doc: 'Chính sách Học bổng — Từ 26.00 điểm THPT hoặc HSG Quốc gia'
  }
];

export const AuthShowcaseAnimation: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % highlights.length);
    }, 4200);
    return () => clearInterval(timer);
  }, []);

  const active = highlights[currentIdx];

  return (
    <div className="relative z-10 flex flex-col justify-between flex-1 py-6 select-none">
      {/* Khối trung tâm tối giản, thoáng và có chuyển động mượt */}
      <div className="my-auto max-w-md space-y-7">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/8 border border-white/15 text-[11px] font-medium text-sky-100/90 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Tuyển sinh Đại học Chính quy 2026</span>
          </div>

          <h1 className="text-3xl xl:text-[38px] font-black tracking-tight leading-[1.18] text-white">
            Cổng Tư Vấn Tuyển Sinh{' '}
            <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-sky-300 bg-clip-text text-transparent">
              Thông Minh & Minh Bạch
            </span>
          </h1>

          <p className="text-[13px] text-sky-100/70 leading-relaxed">
            Tra cứu Đề án tuyển sinh, học phí và kết nối trực tiếp Ban Tuyển sinh Đại học DATNDVH 24/7.
          </p>
        </motion.div>

        {/* Một thẻ nổi duy nhất xoay vòng tinh gọn */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-2xl bg-white/[0.07] backdrop-blur-md border border-white/12 p-4 shadow-xl space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              Trợ lý AI RAG 2026
            </span>
            <div className="flex items-center gap-1.5">
              {highlights.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Xem gợi ý ${idx + 1}`}
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === currentIdx ? 'w-5 bg-amber-300' : 'w-1.5 bg-white/25 hover:bg-white/40'
                  }`}
                />
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentIdx}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28 }}
              className="space-y-1.5"
            >
              <p className="text-sm font-semibold text-white leading-snug">{active.q}</p>
              <p className="inline-flex items-center gap-1.5 text-[11px] text-sky-200/80">
                <FileText className="w-3 h-3 text-amber-300 shrink-0" />
                <span>{active.doc}</span>
              </p>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Chỉ số tinh gọn trên một dòng */}
        <div className="flex items-center gap-6 pt-1 text-xs text-sky-100/75">
          <div>
            <span className="text-base font-black text-white mr-1">14+</span>
            <span>Ngành đào tạo</span>
          </div>
          <span className="w-1 h-1 rounded-full bg-white/25" />
          <div>
            <span className="text-base font-black text-white mr-1">4 PTXT</span>
            <span>Xét tuyển 2026</span>
          </div>
          <span className="w-1 h-1 rounded-full bg-white/25" />
          <div>
            <span className="text-base font-black text-white mr-1">24/7</span>
            <span>Hỗ trợ trực tuyến</span>
          </div>
        </div>
      </div>

      {/* Chân trang tối giản */}
      <div className="flex items-center justify-between text-[11px] text-sky-200/65 pt-4 border-t border-white/10">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          Bảo mật Argon2id & JWT
        </span>
        <span className="inline-flex items-center gap-1.5">
          <PhoneCall className="w-3.5 h-3.5 text-amber-300" />
          Hotline: 0359417365
        </span>
      </div>
    </div>
  );
};
