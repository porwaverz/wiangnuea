import React, { useEffect, useState } from 'react';
import { lannaAudio } from '../audio/lannaSynth';
import { southernVoice } from '../audio/southernVoice';
import { analyzeFortuneQuestion, FortuneReadingResult } from '../game/fortuneEngine';
import { drawSiamsieStick } from '../game/rules';
import { SiamsieFortune } from '../game/types';

interface SiamsieModalProps {
  templeNameTh: string;
  onClose: () => void;
}

const LEVEL_STYLES: Record<SiamsieFortune['levelTh'], string> = {
  'ดีมาก': 'bg-amber-400 text-stone-950 border-amber-200',
  'ดี': 'bg-emerald-500 text-stone-950 border-emerald-200',
  'ปานกลาง': 'bg-sky-500 text-stone-950 border-sky-200',
  'ระมัดระวัง': 'bg-rose-500 text-white border-rose-200',
};

const QUICK_PROMPTS = [
  'เรื่องความรักช่วงนี้จะเป็นยังไง',
  'การงานและการเรียนเดือนนี้ราบรื่นไหม',
  'โชคลาภการเงินจะดีขึ้นไหม',
  'สุขภาพและการเดินทางปลอดภัยไหม',
];

export const SiamsieModal: React.FC<SiamsieModalProps> = ({ templeNameTh, onClose }) => {
  const [mode, setMode] = useState<'ask' | 'sticks'>('ask');
  const [question, setQuestion] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [phase, setPhase] = useState<'ready' | 'shaking' | 'reveal'>('ready');
  const [fortune, setFortune] = useState<SiamsieFortune | null>(null);
  const [analysis, setAnalysis] = useState<FortuneReadingResult | null>(null);
  const [history, setHistory] = useState<FortuneReadingResult[]>([]);
  const [drawCount, setDrawCount] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleAnalyzeQuestion = (overrideText?: string) => {
    const text = (overrideText ?? question).trim();
    if (text.length < 2) {
      setValidationError('กรุณาพิมพ์คำถามที่ต้องการดูดวงก่อนกดทำนายดวง');
      return;
    }
    if (phase === 'shaking') return;
    setValidationError(null);
    setQuestion(text);
    setPhase('shaking');
    setAnalysis(null);
    lannaAudio.playSiamsieShake();
    window.setTimeout(() => {
      const result = analyzeFortuneQuestion(text);
      setAnalysis(result);
      setHistory((prev) => [result, ...prev.filter((h) => h.id !== result.id)].slice(0, 8));
      setDrawCount((c) => c + 1);
      setPhase('reveal');
      lannaAudio.playSfx('chime');
      southernVoice.speakText(result.mainPredictionTh);
    }, 620);
  };

  const handleAskNew = () => {
    setQuestion('');
    setAnalysis(null);
    setValidationError(null);
    setPhase('ready');
  };

  const handleShakeStick = () => {
    if (phase === 'shaking') return;
    setPhase('shaking');
    setFortune(null);
    lannaAudio.playSiamsieShake();
    window.setTimeout(() => {
      const result = drawSiamsieStick();
      setFortune(result);
      setDrawCount((c) => c + 1);
      setPhase('reveal');
      lannaAudio.playSfx('chime');
      southernVoice.speakCue('temple_fortune');
    }, 950);
  };

  return (
    <div
      data-testid="siamsie-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      style={{ backgroundColor: 'rgba(10, 5, 2, 0.78)' }}
    >
      <div
        className="w-full max-w-xl max-h-[92dvh] overflow-y-auto lanna-scroll rounded-3xl border-2 border-amber-400/90 shadow-2xl p-5 sm:p-6 space-y-4"
        style={{ backgroundColor: '#1f1008', WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-amber-500/35 pb-3">
          <div>
            <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-amber-300 leading-snug">
              ลานธรรมะธีมงานบุญ • 2 จุดแยกชัด
            </h2>
            <p className="font-lanna-body text-xs sm:text-sm text-amber-100/85">
              {templeNameTh} • (1) เช็กดวงแหลงใต้ พิมพ์ถามได้ทุกเรื่อง | (2) เขย่าติ้วเซียมซี 28 ใบ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 min-h-[40px] rounded-xl border border-amber-500/70 bg-stone-900 hover:bg-stone-800 px-3.5 py-1.5 font-lanna-ui text-sm font-bold text-amber-200 cursor-pointer"
          >
            ปิด
          </button>
        </div>

        {/* Mode Switch — Strictly Separate 2 Temple Stations */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            data-testid="fortune-tab-ask"
            onClick={() => {
              setMode('ask');
              setPhase(analysis ? 'reveal' : 'ready');
            }}
            className={`min-h-[42px] rounded-xl border-2 font-lanna-ui text-sm font-bold cursor-pointer ${
              mode === 'ask'
                ? 'border-amber-300 bg-amber-400 text-stone-950'
                : 'border-amber-700/60 bg-stone-900 text-amber-100 hover:border-amber-500'
            }`}
          >
            🔮 1. เช็กดวงแหลงใต้ (AI)
          </button>
          <button
            type="button"
            data-testid="fortune-tab-sticks"
            onClick={() => {
              setMode('sticks');
              setPhase(fortune ? 'reveal' : 'ready');
            }}
            className={`min-h-[42px] rounded-xl border-2 font-lanna-ui text-sm font-bold cursor-pointer ${
              mode === 'sticks'
                ? 'border-amber-300 bg-amber-400 text-stone-950'
                : 'border-amber-700/60 bg-stone-900 text-amber-100 hover:border-amber-500'
            }`}
          >
            🎋 2. เขย่าติ้วเซียมซี 28 ใบ
          </button>
        </div>

        {mode === 'ask' && (
          <div className="space-y-4">
            {/* Input Area */}
            <div className="rounded-2xl border border-amber-500/40 bg-stone-950/75 p-4 space-y-3">
              <label htmlFor="fortune-question-input" className="block font-lanna-ui text-sm font-bold text-amber-200">
                พิมพ์คำถามที่อยากรู้ (ความรัก / การงาน / การเรียน / การเงิน / สุขภาพ / การเดินทาง)
              </label>
              <textarea
                id="fortune-question-input"
                data-testid="fortune-question-input"
                rows={2}
                maxLength={220}
                value={question}
                onChange={(e) => {
                  setQuestion(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAnalyzeQuestion();
                  }
                }}
                placeholder="เช่น ช่วงนี้ความรักจะสมหวังไหม หรือ สอบปลายภาคจะผ่านไหม"
                className="w-full rounded-xl border border-amber-500/60 bg-stone-900 px-3.5 py-2.5 text-sm font-lanna-body text-amber-50 placeholder:text-stone-500 focus:border-amber-300 focus:outline-none"
              />
              {validationError && (
                <p className="font-lanna-ui text-xs font-semibold text-rose-300">{validationError}</p>
              )}

              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((qp) => (
                  <button
                    key={qp}
                    type="button"
                    onClick={() => handleAnalyzeQuestion(qp)}
                    className="rounded-lg border border-amber-600/45 bg-stone-900/90 hover:border-amber-400 px-2.5 py-1 font-lanna-ui text-[11px] text-amber-100 cursor-pointer"
                  >
                    {qp}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  data-testid="fortune-submit-btn"
                  disabled={phase === 'shaking'}
                  onClick={() => handleAnalyzeQuestion()}
                  className="flex-1 min-h-[48px] rounded-xl border-2 border-amber-200 bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-110 disabled:opacity-60 text-stone-950 font-lanna-ornate text-xl font-bold px-5 shadow-lg cursor-pointer"
                >
                  {phase === 'shaking' ? '🔮 กำลังตั้งจิตวิเคราะห์...' : '🔮 ทำนายดวง'}
                </button>
                {(analysis || question) && (
                  <button
                    type="button"
                    data-testid="fortune-reset-btn"
                    onClick={handleAskNew}
                    className="min-h-[48px] rounded-xl border border-amber-500/60 bg-stone-900 hover:bg-stone-800 px-4 font-lanna-ui text-sm font-bold text-amber-200 cursor-pointer"
                  >
                    ถามเรื่องใหม่
                  </button>
                )}
              </div>
            </div>

            {/* Result Card */}
            {phase === 'reveal' && analysis && (
              <div
                data-testid="fortune-result-card"
                className="rounded-2xl border-2 border-amber-400/80 bg-amber-950/35 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/30 pb-2">
                  <div>
                    <div className="font-lanna-ui text-xs text-amber-300">
                      {analysis.categoryIcon} หมวด: <strong>{analysis.categoryTh}</strong> • โทนคำถาม:{' '}
                      {analysis.moodTone === 'positive'
                        ? 'เชิงบวก/มีหวัง'
                        : analysis.moodTone === 'worried'
                        ? 'กังวล/ต้องการกำลังใจ'
                        : 'ใคร่รู้/ค้นหาคำตอบ'}
                    </div>
                    <div className="font-lanna-ornate text-xl font-bold text-amber-100 mt-0.5">
                      “{analysis.question}”
                    </div>
                  </div>
                  <div className="rounded-xl border border-emerald-400/70 bg-emerald-950/75 px-3 py-1 text-center shrink-0">
                    <div className="font-lanna-ui text-[10px] text-emerald-200">พลังดวง</div>
                    <div className="font-lanna-ui text-lg font-bold text-emerald-300 tabular-nums">
                      {analysis.energyPercent}%
                    </div>
                  </div>
                </div>

                {analysis.matchedKeywords.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-lanna-ui text-[11px] text-amber-200/80">คำสำคัญ:</span>
                    {analysis.matchedKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-md border border-amber-500/40 bg-stone-900 px-2 py-0.5 font-lanna-ui text-[11px] text-amber-200"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}

                <div className="rounded-xl border border-amber-500/30 bg-stone-950/70 p-3 space-y-1.5">
                  <div className="font-lanna-ui text-xs font-bold text-amber-300">
                    คำทำนายหลัก • {analysis.energyLabelTh}
                  </div>
                  <p className="font-lanna-body text-sm sm:text-base text-amber-50 leading-relaxed">
                    {analysis.mainPredictionTh}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/35 p-3 space-y-1">
                  <div className="font-lanna-ui text-xs font-bold text-emerald-300">คำแนะนำเพื่อเสริมดวง</div>
                  <p className="font-lanna-body text-sm text-emerald-50 leading-relaxed">{analysis.actionAdviceTh}</p>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center font-lanna-ui">
                  <div className="rounded-xl bg-stone-900/90 border border-amber-700/40 p-2">
                    <div className="text-[10px] text-amber-300">เลขนำโชค</div>
                    <div className="text-base font-bold text-amber-100 tabular-nums">{analysis.luckyNumber}</div>
                  </div>
                  <div className="rounded-xl bg-stone-900/90 border border-amber-700/40 p-2">
                    <div className="text-[10px] text-amber-300">สีเสริมพลัง</div>
                    <div className="text-xs sm:text-sm font-bold text-amber-100 mt-0.5">{analysis.luckyColorTh}</div>
                  </div>
                  <div className="rounded-xl bg-stone-900/90 border border-amber-700/40 p-2">
                    <div className="text-[10px] text-amber-300">ช่วงเวลาดี</div>
                    <div className="text-xs sm:text-sm font-bold text-amber-100 mt-0.5">{analysis.luckyTimeTh}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Session History */}
            {history.length > 0 && (
              <div className="rounded-2xl border border-amber-500/30 bg-stone-950/65 p-3.5 space-y-2">
                <div className="font-lanna-ui text-xs font-bold text-amber-300">
                  ประวัติคำทำนายรอบนี้ ({history.length})
                </div>
                <div className="space-y-1.5 max-h-40 overflow-y-auto lanna-scroll pr-1">
                  {history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setAnalysis(item);
                        setQuestion(item.question);
                        setPhase('reveal');
                      }}
                      className="w-full text-left rounded-xl border border-amber-700/35 bg-stone-900/80 hover:border-amber-400 px-3 py-2 flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="font-lanna-body text-xs text-amber-100 truncate">
                        [{item.categoryTh}] {item.question}
                      </span>
                      <span className="shrink-0 font-lanna-ui text-[11px] font-bold text-emerald-300 tabular-nums">
                        {item.energyPercent}%
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {mode === 'sticks' && (
          <div className="space-y-4">
            {/* Bamboo Cylinder Visual Stage */}
            <div className="flex flex-col items-center justify-center py-4 rounded-2xl border border-amber-500/35 bg-stone-950/75 relative overflow-hidden">
              <div className={`relative flex flex-col items-center ${phase === 'shaking' ? 'animate-siamsie-shake' : ''}`}>
                <div className="flex items-end justify-center gap-1 -mb-2 z-0">
                  {[-18, -11, -5, 0, 6, 12, 19].map((deg, idx) => (
                    <span
                      key={idx}
                      className="block w-2 h-14 rounded-t-sm border border-amber-700/80"
                      style={{
                        background: 'linear-gradient(to bottom, #ef4444 0%, #ef4444 18%, #fde68a 18%, #d9a760 100%)',
                        transform: `rotate(${deg}deg) translateY(${idx === 3 && phase === 'reveal' ? '-16px' : '0px'})`,
                        transition: 'transform 0.35s ease',
                      }}
                    />
                  ))}
                </div>
                <div
                  className="relative z-10 w-24 h-28 rounded-b-2xl rounded-t-md border-2 border-amber-300 flex flex-col items-center justify-center shadow-xl"
                  style={{
                    background: 'linear-gradient(90deg, #7f1d1d 0%, #dc2626 42%, #b91c1c 75%, #7f1d1d 100%)',
                  }}
                >
                  <div className="absolute top-2 inset-x-0 h-2 bg-amber-300/90" />
                  <div className="absolute bottom-3 inset-x-0 h-2 bg-amber-400/85" />
                  <span className="font-lanna-ornate text-3xl font-bold text-amber-200 drop-shadow">
                    {phase === 'reveal' && fortune ? fortune.number : 'เซียม'}
                  </span>
                </div>
              </div>

              <p className="mt-3 font-lanna-ui text-sm sm:text-base text-amber-100 text-center px-3">
                {phase === 'ready' && 'ตั้งจิตอธิษฐานให้แน่วแน่ แล้วกดเขย่ากระบอกเซียมซี'}
                {phase === 'shaking' && 'กำลังเขย่าติ้วไม้ไผ่... กรึ๊กๆ กรั๊กๆ...'}
                {phase === 'reveal' && fortune && `ได้ติ้วเซียมซี ใบที่ ${fortune.number}! (ครั้งที่ ${drawCount})`}
              </p>
            </div>

            {phase === 'reveal' && fortune && (
              <div className="rounded-2xl border-2 border-amber-400/75 bg-amber-950/35 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-lanna-ornate text-xl sm:text-2xl font-bold text-amber-200">
                    ใบที่ {fortune.number} • {fortune.titleTh}
                  </div>
                  <span
                    className={`rounded-full border px-3 py-0.5 font-lanna-ui text-xs sm:text-sm font-bold ${LEVEL_STYLES[fortune.levelTh]}`}
                  >
                    ระดับดวง: {fortune.levelTh}
                  </span>
                </div>

                <div className="rounded-xl border border-amber-500/30 bg-stone-950/65 p-3 font-lanna-body text-sm sm:text-base text-amber-100 whitespace-pre-line text-center italic">
                  “{fortune.poemTh}”
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm font-lanna-body">
                  <div className="rounded-xl bg-stone-900/90 border border-amber-700/40 p-2.5">
                    <div className="font-lanna-ui text-xs font-bold text-amber-300">💼 การงาน</div>
                    <div className="text-amber-50 mt-0.5">{fortune.workTh}</div>
                  </div>
                  <div className="rounded-xl bg-stone-900/90 border border-amber-700/40 p-2.5">
                    <div className="font-lanna-ui text-xs font-bold text-emerald-300">💰 การเงิน</div>
                    <div className="text-amber-50 mt-0.5">{fortune.moneyTh}</div>
                  </div>
                  <div className="rounded-xl bg-stone-900/90 border border-amber-700/40 p-2.5">
                    <div className="font-lanna-ui text-xs font-bold text-pink-300">💖 ความรัก</div>
                    <div className="text-amber-50 mt-0.5">{fortune.loveTh}</div>
                  </div>
                  <div className="rounded-xl bg-stone-900/90 border border-amber-700/40 p-2.5">
                    <div className="font-lanna-ui text-xs font-bold text-sky-300">🌿 สุขภาพ</div>
                    <div className="text-amber-50 mt-0.5">{fortune.healthTh}</div>
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={phase === 'shaking'}
              onClick={handleShakeStick}
              className="w-full min-h-[52px] rounded-2xl border-2 border-amber-200 bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-110 disabled:opacity-60 text-stone-950 font-lanna-ornate text-2xl font-bold px-5 py-2.5 shadow-lg transition-transform active:scale-95 cursor-pointer"
            >
              {phase === 'shaking' ? 'กำลังเขย่าติ้ว...' : phase === 'reveal' ? 'เขย่าเสี่ยงทายอีกครั้ง' : 'เขย่ากระบอกเซียมซี!'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
