import React from 'react';

interface PhotoPreviewModalProps {
  dataUrl: string;
  captionTh: string;
  onClose: () => void;
}

export const PhotoPreviewModal: React.FC<PhotoPreviewModalProps> = ({
  dataUrl,
  captionTh,
  onClose,
}) => {
  const filename = `wiang-nuea-${Date.now()}.png`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10, 6, 4, 0.90)' }}
    >
      <div
        className="flex w-full max-w-2xl flex-col gap-4 rounded-3xl border-2 border-amber-400 p-4 sm:p-6 shadow-2xl"
        style={{ backgroundColor: 'rgba(26, 16, 10, 0.99)' }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-amber-300">
              📸 ภาพความทรงจำจากเวียงเหนือ
            </h2>
            <p className="font-lanna-body text-xs sm:text-sm text-amber-100/80">
              {captionTh}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-amber-400/60 bg-stone-900 px-3 py-1.5 font-lanna-ui text-sm font-bold text-amber-200 hover:bg-stone-800"
          >
            ✕ ปิด
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border-2 border-amber-500/60 bg-stone-950">
          <img
            src={dataUrl}
            alt={captionTh}
            className="block max-h-[60dvh] w-full object-contain"
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-amber-500/50 bg-stone-900 px-4 py-2 font-lanna-ui text-sm font-bold text-amber-100 hover:bg-stone-800"
          >
            กลับไปเดินเที่ยวต่อ
          </button>
          <a
            href={dataUrl}
            download={filename}
            className="rounded-xl bg-amber-400 px-5 py-2 font-lanna-ui text-sm font-bold text-stone-950 hover:bg-amber-300"
          >
            💾 ดาวน์โหลดภาพ PNG
          </a>
        </div>
      </div>
    </div>
  );
};
