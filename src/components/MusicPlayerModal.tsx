import React, { useState } from 'react';
import { LANNA_TRACKS, LannaMood, LannaTrackId, lannaAudio } from '../audio/lannaSynth';
import { UI_LOCALE } from '../game/localization';

interface MusicPlayerModalProps {
  musicMuted: boolean;
  onToggleMute: () => void;
  onLaunchRhythmGame: () => void;
  onClose: () => void;
}

const MOOD_TABS: Array<{ id: 'all' | LannaMood; labelTh: string }> = [
  { id: 'all', labelTh: 'ทั้งหมด' },
  { id: 'serene', labelTh: '🌫️ ผ่อนคลาย / สายหมอก' },
  { id: 'market', labelTh: '🏮 ตลาด / ซอเมือง' },
  { id: 'festive', labelTh: '🥁 เทศกาล / กลองสะบัดชัย' },
  { id: 'mystic', labelTh: '🕯️ พิธีโบราณ / ลี้ลับ' },
];

const INSTRUMENTS: Array<{ id: string; nameTh: string; descTh: string; play: () => void }> = [
  { id: 'salo', nameTh: '🎻 สะล้อ (Salo)', descTh: 'ซอสามสายล้านนาเสียงหวานซึ้ง', play: () => lannaAudio.playSalo(440, 0.7, 0.14) },
  { id: 'sueng', nameTh: '🪕 ซึง (Sueng)', descTh: 'เครื่องดีดสายทองเหลืองกังวานใส', play: () => lannaAudio.playSueng(523.25, 0.22) },
  { id: 'pinpia', nameTh: '🎼 พิณเปี๊ยะ (Pin Pia)', descTh: 'พิณโบราณเสียงนุ่มลุ่มลึก', play: () => lannaAudio.playPinPia(293.66, 0.16) },
  { id: 'pinae', nameTh: '🎺 ปี่แน (Pi Nae)', descTh: 'ปี่ลิ้นคู่โทนแห่ประเพณีล้านนา', play: () => lannaAudio.playPiNae(587.33, 0.45, 0.12) },
  { id: 'khlui', nameTh: '🪈 ขลุ่ยเมือง (Khlui)', descTh: 'ขลุ่ยไม้ไผ่พริ้วไหวกลางหุบเขา', play: () => lannaAudio.playKhlui(659.25, 0.5, 0.14) },
  { id: 'sabatchai', nameTh: '🥁 กลองสะบัดชัย', descTh: 'กลองศึกและงานปอยหลวงกึกก้อง', play: () => lannaAudio.playKlongSabatChai(0.28) },
  { id: 'tengthing', nameTh: '🪘 กลองเต่งทิ้ง', descTh: 'กลองจังหวะฟ้อนและซอปั่นฝ้าย', play: () => lannaAudio.playKlongTengThing(0.24) },
  { id: 'ching', nameTh: '🔔 ฉิ่งล้านนา', descTh: 'กำกับจังหวะเพลงพื้นเมือง', play: () => lannaAudio.playChing(true) },
];

export const MusicPlayerModal: React.FC<MusicPlayerModalProps> = ({
  musicMuted,
  onToggleMute,
  onLaunchRhythmGame,
  onClose,
}) => {
  const [activeTrack, setActiveTrack] = useState<LannaTrackId>(lannaAudio.currentTrackId);
  const [moodFilter, setMoodFilter] = useState<'all' | LannaMood>('all');
  const t = UI_LOCALE.musicPlayer;

  const visibleTracks = moodFilter === 'all' ? LANNA_TRACKS : LANNA_TRACKS.filter((tr) => tr.mood === moodFilter);

  const handleSelectTrack = (id: LannaTrackId) => {
    setActiveTrack(id);
    if (musicMuted) onToggleMute();
    lannaAudio.selectTrack(id);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-4" style={{ backgroundColor: 'rgba(10, 6, 4, 0.90)' }}>
      <div
        className="w-full max-w-5xl max-h-[92vh] overflow-y-auto lanna-scroll rounded-3xl border-2 border-amber-400 p-4 sm:p-5 md:p-6 shadow-2xl space-y-3.5"
        style={{ backgroundColor: 'rgba(26, 15, 9, 0.99)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-amber-500/40 pb-3">
          <div>
            <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-amber-300">{t.title}</h2>
            <p className="font-lanna-body text-sm sm:text-base text-amber-100/90">{t.subtitle}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleMute}
              className="rounded-xl border-2 border-amber-500/70 bg-stone-900 hover:bg-stone-800 px-3.5 py-1.5 font-lanna-ui text-sm sm:text-base font-bold text-amber-100"
            >
              {musicMuted ? t.unmuteBtn : t.muteBtn}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border-2 border-amber-400 bg-stone-900 hover:bg-amber-800 px-3.5 py-1.5 font-lanna-ui text-sm sm:text-base font-bold text-amber-100"
            >
              {UI_LOCALE.common.close}
            </button>
          </div>
        </div>

        {/* Named Traditional Lanna Tracks */}
        <div data-track-count={LANNA_TRACKS.length}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <h3 className="font-lanna-ornate text-lg sm:text-xl font-bold text-amber-300">
              {t.trackListHeading} ({LANNA_TRACKS.length} บทเพลง)
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {MOOD_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMoodFilter(tab.id)}
                  className={`rounded-xl border px-2.5 py-1 font-lanna-ui text-xs sm:text-sm font-bold ${
                    moodFilter === tab.id
                      ? 'border-amber-300 bg-amber-500 text-stone-950'
                      : 'border-amber-700/60 bg-stone-900 text-amber-100 hover:border-amber-400'
                  }`}
                >
                  {tab.labelTh}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {visibleTracks.map((tr) => {
              const selected = activeTrack === tr.id;
              return (
                <button
                  key={tr.id}
                  type="button"
                  data-track-id={tr.id}
                  onClick={() => handleSelectTrack(tr.id)}
                  className={`rounded-2xl border-2 p-3 text-left transition-transform active:scale-95 ${
                    selected
                      ? 'border-amber-300 bg-amber-900/60 text-white shadow-lg'
                      : 'border-amber-700/60 bg-stone-900/90 text-amber-100 hover:border-amber-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-lanna-ornate text-lg sm:text-xl font-bold text-amber-300">{tr.nameTh}</div>
                    {selected && (
                      <span className="rounded-lg bg-amber-500 px-2 py-0.5 font-lanna-ui text-xs font-bold text-stone-950 shrink-0">
                        ▶ กำลังเล่น
                      </span>
                    )}
                  </div>
                  <div className="font-lanna-ui text-xs sm:text-sm text-emerald-300 mt-0.5">{tr.instrumentsTh}</div>
                  <div className="font-lanna-body text-sm text-amber-100/90 mt-0.5 leading-snug">{tr.descTh}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Playable Lanna Instruments */}
        <div>
          <h3 className="font-lanna-ornate text-lg sm:text-xl font-bold text-amber-300 mb-2">{t.instrumentsHeading}</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {INSTRUMENTS.map((inst) => (
              <button
                key={inst.id}
                type="button"
                onClick={() => {
                  lannaAudio.unlockAndStart();
                  inst.play();
                }}
                className="rounded-xl border-2 border-amber-600/60 bg-stone-900 hover:bg-amber-800/80 p-2.5 text-left transition-transform active:scale-95"
              >
                <div className="font-lanna-ui text-sm sm:text-base font-bold text-amber-200">{inst.nameTh}</div>
                <div className="font-lanna-body text-xs text-amber-100/80 mt-0.5 leading-snug">{inst.descTh}</div>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onLaunchRhythmGame}
          className="w-full rounded-2xl border-2 border-amber-200 bg-amber-500 hover:bg-amber-400 py-3 font-lanna-ornate text-xl sm:text-2xl font-bold text-stone-950 shadow-xl"
        >
          {t.playRhythmBtn}
        </button>
      </div>
    </div>
  );
};
