import React from 'react';
import { HelpCircle, X } from 'lucide-react';

interface HowToPlayModalProps {
  open: boolean;
  onClose: () => void;
}

const GUIDE_ITEMS: Array<{ icon: string; title: string; desc: string }> = [
  { icon: '🕹️', title: 'การเดินและกล้อง 360°', desc: 'มือถือ/iPad ใช้จอยสติ๊กซ้ายและลากหน้าจออีกนิ้วเพื่อหมุนกล้อง 360° พร้อมกันได้ • PC ใช้ WASD / ลูกศร และกด R รีเซ็ตกล้อง' },
  { icon: '🌊', title: 'ฟิสิกส์น้ำ & ว่ายน้ำจริง', desc: 'เดินลงทะเลอันดามันไม่ได้ — ตัวละครจะเข้าโหมดว่ายน้ำพร้อมระลอกคลื่นรอบตัว! ใช้เรือหางยาวหรือสปีดโบ๊ทเพื่อข้ามน้ำ' },
  { icon: '🌦️', title: 'อากาศฝนแปดแดดสี่', desc: 'ท้องฟ้าเปลี่ยนสลับระหว่างแดดจ้าชายเล กับฝนตกหนักพร้อมเสียงฝนและหมอกชื้นตลอดวัน' },
  { icon: '🚤', title: 'ซาเล้ง • กระบะ • เรือหางยาว • สปีดโบ๊ท', desc: 'เลือกขับรถซาเล้งพ่วงข้าง รถกระบะขนยาง-ผลไม้ เรือหางยาว หรือสปีดโบ๊ท มีโลโก้ชาวเลปักษ์ใต้ทุกคัน กด "ลงรถ" ได้ทันที' },
  { icon: '🚇', title: 'BTS ลอยฟ้า & MRT ใต้ดิน', desc: 'ฝั่งอันดามันเชื่อมด้วย BTS ลอยฟ้า (หน้าผาหินปูน ป่าโกงกาง) และฝั่งอ่าวไทยเชื่อมด้วย MRT ใต้ดิน (ตลาดเช้า งานบุญ สวนยาง)' },
  { icon: '🛕', title: 'ลานธรรมะธีมงานบุญ (2 จุดแยกชัด)', desc: 'แยกชัดเจนระหว่าง (1) เขย่าติ้วเซียมซีไม้ไผ่ 28 ใบ และ (2) พิมพ์คำถามเช็กดวงแหลงใต้สุดฮา!' },
  { icon: '🔊', title: 'เสียงแหลงใต้แท้ & ดนตรีใต้', desc: 'มีทั้งเสียงดนตรีพื้นบ้านใต้คึกคัก และเสียงพากย์ภาษาใต้พร้อมคำบรรยายเมื่อขับเร็ว เจอของแรร์ หรือทักทาย NPC!' },
  { icon: '🦘', title: 'กระโดด • ก้ม • เต้น', desc: 'กดปุ่มขวาบนจอ (หรือ PC: Space กระโดด / C ก้ม / G เต้น) พร้อมเล่นกับเพื่อนออนไลน์' },
  { icon: '🌐', title: 'ออนไลน์ & ไมค์เสียงสด', desc: 'กดปุ่มลูกโลกเพื่อเปิดไมค์คุยสดกับเพื่อน (มีแชทข้อความสำรองถ้าไม่สะดวกเปิดไมค์)' },
  { icon: '📸', title: 'ถ่ายภาพ & สมุดแสตมป์', desc: 'ถ่ายโปสการ์ดติดลายเซ็นผู้สร้าง และสะสมตราประทับแลนด์มาร์กทั้งอันดามันและอ่าวไทย!' },
];

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ open, onClose }) => {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[86vh] flex flex-col rounded-3xl border border-teal-300 bg-[#f0f9ff] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-sky-100 via-teal-100 to-amber-100 border-b border-teal-200">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-teal-700" />
            <h3 className="text-base font-bold text-slate-900">วิธีการเล่นชาวเลปักษ์ใต้</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-600 hover:bg-white/80 cursor-pointer"
            aria-label="ปิดวิธีเล่น"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {GUIDE_ITEMS.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-teal-200/80 bg-white p-3 shadow-xs"
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">{item.icon}</span>
                <h4 className="text-xs font-bold text-slate-900">{item.title}</h4>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="px-4 py-3 bg-sky-50 border-t border-teal-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl bg-teal-600 text-white px-5 py-2 text-xs font-bold hover:bg-teal-700 cursor-pointer"
          >
            เข้าใจแล้ว ลุยเลยน้องเหอ!
          </button>
        </div>
      </div>
    </div>
  );
};
