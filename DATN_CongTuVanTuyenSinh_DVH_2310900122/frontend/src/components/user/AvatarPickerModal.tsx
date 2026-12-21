import React, { useState, useRef } from 'react';
import { 
  Camera, 
  Upload, 
  Image as ImageIcon, 
  Check, 
  X, 
  Sparkles, 
  Link as LinkIcon 
} from 'lucide-react';

export const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200'
];

interface AvatarPickerModalProps {
  isOpen: boolean;
  currentAvatar?: string;
  onClose: () => void;
  onSave: (newAvatarUrl: string) => void;
}

export const AvatarPickerModal: React.FC<AvatarPickerModalProps> = ({
  isOpen,
  currentAvatar,
  onClose,
  onSave
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'presets' | 'url'>('upload');
  const [selectedAvatar, setSelectedAvatar] = useState(currentAvatar || PRESET_AVATARS[0]);
  const [customUrl, setCustomUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Vui lòng chọn ảnh có dung lượng dưới 5MB!');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        setSelectedAvatar(event.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApply = () => {
    if (activeTab === 'url' && customUrl.trim()) {
      onSave(customUrl.trim());
    } else {
      onSave(selectedAvatar);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-blue-900" />
            <h3 className="font-semibold text-slate-900 text-sm">
              Cập nhật ảnh đại diện hồ sơ
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Preview ảnh hiện tại */}
        <div className="py-4 bg-slate-50 border-b border-slate-100 flex flex-col items-center justify-center">
          <div className="relative group">
            <img
              src={activeTab === 'url' && customUrl.trim() ? customUrl : selectedAvatar}
              alt="Avatar Preview"
              className="w-20 h-20 rounded-full object-cover border-2 border-white shadow-sm ring-2 ring-blue-900/20"
              onError={(e) => {
                // fallback placeholder
                (e.target as HTMLImageElement).src = PRESET_AVATARS[0];
              }}
            />
          </div>
          <span className="text-xs text-slate-500 mt-2">Ảnh xem trước hiển thị trên hồ sơ</span>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-100 text-xs font-medium">
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
              activeTab === 'upload'
                ? 'border-blue-900 text-blue-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Tải từ thiết bị
          </button>
          <button
            onClick={() => setActiveTab('presets')}
            className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
              activeTab === 'presets'
                ? 'border-blue-900 text-blue-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Avatar mẫu
          </button>
          <button
            onClick={() => setActiveTab('url')}
            className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
              activeTab === 'url'
                ? 'border-blue-900 text-blue-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Đường dẫn URL
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-5">
          {activeTab === 'upload' && (
            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-8 border-2 border-dashed border-slate-200 hover:border-blue-900 rounded-lg flex flex-col items-center justify-center gap-2 text-slate-600 hover:text-blue-900 bg-slate-50/50 hover:bg-blue-50/20 transition-colors"
              >
                <Upload className="w-6 h-6 text-slate-400 group-hover:text-blue-900" />
                <span className="text-xs font-semibold">Chọn file ảnh từ điện thoại hoặc máy tính</span>
                <span className="text-[11px] text-slate-400">Định dạng JPG, PNG, WEBP (Tối đa 5MB)</span>
              </button>
            </div>
          )}

          {activeTab === 'presets' && (
            <div className="space-y-2">
              <span className="text-xs text-slate-500 block mb-2">
                Chọn avatar đại diện mẫu dành cho sinh viên và cán bộ:
              </span>
              <div className="grid grid-cols-6 gap-2">
                {PRESET_AVATARS.map((url, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedAvatar(url)}
                    className={`relative rounded-full overflow-hidden aspect-square border-2 transition-all ${
                      selectedAvatar === url
                        ? 'border-blue-900 ring-2 ring-blue-900/30 scale-105'
                        : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt={`Avatar ${i}`} className="w-full h-full object-cover" />
                    {selectedAvatar === url && (
                      <div className="absolute inset-0 bg-blue-900/20 flex items-center justify-center">
                        <Check className="w-3.5 h-3.5 text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'url' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-slate-700">
                Nhập đường dẫn trực tiếp đến ảnh
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  placeholder="https://example.com/avatar.jpg"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:border-blue-900 focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded transition-colors"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-900 hover:bg-blue-800 rounded shadow-xs transition-colors"
          >
            Áp dụng ảnh này
          </button>
        </div>
      </div>
    </div>
  );
};
