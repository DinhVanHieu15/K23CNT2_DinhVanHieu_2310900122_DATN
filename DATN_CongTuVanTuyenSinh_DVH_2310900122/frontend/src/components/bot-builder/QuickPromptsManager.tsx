import React, { useState } from 'react';
import { 
  Sparkles, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  MessageSquare, 
  Tag, 
  Eye, 
  ToggleLeft, 
  ToggleRight 
} from 'lucide-react';

export interface QuickPromptItem {
  id: string;
  label: string;
  category: 'major' | 'tuition' | 'scholarship' | 'procedure' | 'general';
  active: boolean;
  clicksCount: number;
}

const CATEGORY_MAP: Record<QuickPromptItem['category'], { label: string; color: string }> = {
  major: { label: 'Ngành học', color: 'bg-blue-50 text-blue-800 border-blue-200' },
  tuition: { label: 'Học phí', color: 'bg-amber-50 text-amber-800 border-amber-200' },
  scholarship: { label: 'Học bổng', color: 'bg-purple-50 text-purple-800 border-purple-200' },
  procedure: { label: 'Thủ tục', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  general: { label: 'Chung', color: 'bg-slate-50 text-slate-700 border-slate-200' }
};

const DEFAULT_PROMPTS: QuickPromptItem[] = [
  {
    id: 'p1',
    label: 'Chỉ tiêu xét học bạ ngành CNTT năm 2026?',
    category: 'major',
    active: true,
    clicksCount: 3120
  },
  {
    id: 'p2',
    label: 'Học phí năm học 2026 - 2027 là bao nhiêu?',
    category: 'tuition',
    active: true,
    clicksCount: 2890
  },
  {
    id: 'p3',
    label: 'Điều kiện nhận học bổng tài năng 100%?',
    category: 'scholarship',
    active: true,
    clicksCount: 2450
  },
  {
    id: 'p4',
    label: 'Hồ sơ xét tuyển sớm cần những giấy tờ gì?',
    category: 'procedure',
    active: true,
    clicksCount: 1980
  },
  {
    id: 'p5',
    label: 'Cơ hội việc làm ngành Trí tuệ Nhân tạo?',
    category: 'major',
    active: true,
    clicksCount: 1650
  }
];

export const QuickPromptsManager: React.FC = () => {
  const [prompts, setPrompts] = useState<QuickPromptItem[]>(DEFAULT_PROMPTS);
  const [newText, setNewText] = useState('');
  const [newCategory, setNewCategory] = useState<QuickPromptItem['category']>('major');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;

    const newItem: QuickPromptItem = {
      id: `p_${Date.now()}`,
      label: newText.trim(),
      category: newCategory,
      active: true,
      clicksCount: 0
    };
    setPrompts([...prompts, newItem]);
    setNewText('');
  };

  const handleToggle = (id: string) => {
    setPrompts(
      prompts.map((p) => (p.id === id ? { ...p, active: !p.active } : p))
    );
  };

  const handleDelete = (id: string) => {
    setPrompts(prompts.filter((p) => p.id !== id));
  };

  const startEdit = (p: QuickPromptItem) => {
    setEditingId(p.id);
    setEditText(p.label);
  };

  const saveEdit = (id: string) => {
    if (!editText.trim()) return;
    setPrompts(
      prompts.map((p) => (p.id === id ? { ...p, label: editText.trim() } : p))
    );
    setEditingId(null);
  };

  return (
    <div className="bg-white rounded-md border border-slate-200 p-5 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <h3 className="font-semibold text-slate-900 text-base">
              Gợi ý câu hỏi nhanh (Prompt Chips)
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Quản lý các nút bấm gợi ý hiển thị nổi bật trên khung chat cho thí sinh bấm chọn nhanh
          </p>
        </div>
        <span className="text-xs text-slate-500">
          Đang kích hoạt: <strong className="text-blue-900">{prompts.filter((p) => p.active).length}</strong> / {prompts.length}
        </span>
      </div>

      {/* Form thêm câu hỏi mới */}
      <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Nhập nội dung câu hỏi gợi ý nhanh (VD: Học bổng tân sinh viên 2026?)..."
          className="flex-1 text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:border-blue-900 focus:outline-none"
        />
        <select
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value as QuickPromptItem['category'])}
          className="text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:border-blue-900 focus:outline-none"
        >
          <option value="major">Ngành học</option>
          <option value="tuition">Học phí</option>
          <option value="scholarship">Học bổng</option>
          <option value="procedure">Thủ tục</option>
          <option value="general">Chung</option>
        </select>
        <button
          type="submit"
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-900 hover:bg-blue-800 rounded flex items-center justify-center gap-1.5 shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" /> Thêm câu hỏi
        </button>
      </form>

      {/* Danh sách các chip */}
      <div className="divide-y divide-slate-100">
        {prompts.map((p) => {
          const catInfo = CATEGORY_MAP[p.category];

          return (
            <div
              key={p.id}
              className={`py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                !p.active ? 'opacity-60 bg-slate-50/50' : ''
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={`px-2 py-0.5 text-[10px] font-semibold rounded border ${catInfo.color}`}>
                  {catInfo.label}
                </span>

                {editingId === p.id ? (
                  <div className="flex items-center gap-1.5 flex-1">
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="text-xs px-2 py-1 border border-blue-900 rounded focus:outline-none"
                    />
                    <button
                      onClick={() => saveEdit(p.id)}
                      className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="p-1 text-slate-400 hover:bg-slate-100 rounded"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <span className="text-xs font-medium text-slate-800 truncate">
                    {p.label}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4 shrink-0 text-xs">
                <span className="text-slate-400 text-[11px]">
                  <strong>{p.clicksCount.toLocaleString('vi-VN')}</strong> lượt bấm
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleToggle(p.id)}
                    title={p.active ? 'Tạm ẩn' : 'Kích hoạt'}
                    className="p-1 text-slate-500 hover:text-blue-900 transition-colors"
                  >
                    {p.active ? (
                      <ToggleRight className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <ToggleLeft className="w-5 h-5 text-slate-400" />
                    )}
                  </button>
                  <button
                    onClick={() => startEdit(p)}
                    title="Chỉnh sửa"
                    className="p-1 text-slate-400 hover:text-blue-900 transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    title="Xóa"
                    className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
