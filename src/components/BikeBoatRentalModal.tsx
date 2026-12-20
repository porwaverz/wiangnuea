import React from 'react';
import { createDefaultBikeRentalState, isBoatRentalOpen } from '../game/rules';
import { BikeRentalState, PlayerProgress } from '../game/types';

interface BikeBoatRentalModalProps {
  progress: PlayerProgress;
  onUpdateRental: (next: BikeRentalState, bahtDelta: number, xpDelta: number, toastMsg: string) => void;
  onClose: () => void;
}

const SCENIC_SPOTS: Array<{
  id: string;
  labelTh: string;
  hintTh: string;
  timeWindowTh: string;
  checkHours: (hour: number) => boolean;
  rewardBaht: number;
}> = [
  {
    id: 'sunrise_temple',
    labelTh: 'แสงแรกหน้าวัดเวียงเหนือ',
    hintTh: 'เช็กอินชมแสงทองยามเช้าตรู่',
    timeWindowTh: '05:00 – 09:30 น.',
    checkHours: (h) => h >= 5 && h < 9.5,
    rewardBaht: 90,
  },
  {
    id: 'midday_flower_pond',
    labelTh: 'ศาลาริมสระบัวสวนดอกไม้',
    hintTh: 'ปั่นจักรยานแวะชมสวนดอกไม้หลากสี',
    timeWindowTh: '09:30 – 16:30 น.',
    checkHours: (h) => h >= 9.5 && h < 16.5,
    rewardBaht: 80,
  },
  {
    id: 'sunset_observatory',
    labelTh: 'จุดชมอาทิตย์ตกหอดูดาว',
    hintTh: 'เช็กอินลับช่วงเย็นใกล้ค่ำอัสดง',
    timeWindowTh: '16:30 – 19:00 น.',
    checkHours: (h) => h >= 16.5 && h < 19,
    rewardBaht: 120,
  },
  {
    id: 'moonlight_canal',
    labelTh: 'เงาจันทร์ริมคลองหมู่บ้าน',
    hintTh: 'จุดเช็กอินลับใต้แสงจันทร์ยามค่ำ',
    timeWindowTh: '19:00 – 05:00 น.',
    checkHours: (h) => h >= 19 || h < 5,
    rewardBaht: 140,
  },
];

export const BikeBoatRentalModal: React.FC<BikeBoatRentalModalProps> = ({
  progress,
  onUpdateRental,
  onClose,
}) => {
  const rental: BikeRentalState = progress.bikeRental ?? createDefaultBikeRentalState();
  const boatStatus = isBoatRentalOpen(progress.gameMinutes);
  const hour = (progress.gameMinutes % 1440) / 60;
  const isMorningTime = hour >= 5.5 && hour <= 10.5;
  const airAndBrakesDone = rental.airChecked && rental.brakesChecked;
  const guestBikesDone = rental.retrievedGuestBikes.length >= 2;
  const scenicDoneCount = rental.secretCheckinsDone.length;

  const handlePumpAir = () => {
    if (rental.airChecked) return;
    const bothDone = rental.brakesChecked;
    onUpdateRental(
      { ...rental, airChecked: true },
      bothDone ? 60 : 20,
      bothDone ? 25 : 10,
      bothDone
        ? '🔧 เติมลมและตรวจเบรกครบถ้วน! รับค่าจ้างดูแลรถ +฿60'
        : '💨 เติมลมยางจักรยานแน่นพร้อมขี่แล้ว (+฿20)',
    );
  };

  const handleCheckBrakes = () => {
    if (rental.brakesChecked) return;
    const bothDone = rental.airChecked;
    onUpdateRental(
      { ...rental, brakesChecked: true },
      bothDone ? 60 : 20,
      bothDone ? 25 : 10,
      bothDone
        ? '🔧 ตรวจเบรกและเติมลมครบถ้วน! รับค่าจ้างดูแลรถ +฿60'
        : '🛠️ ตรวจผ้าเบรกแน่นหนาปลอดภัยแล้ว (+฿20)',
    );
  };

  const handleRentBike = () => {
    if (rental.bikeRented) {
      onUpdateRental(
        { ...rental, bikeRented: false },
        0,
        0,
        'คืนจักรยานเช่าเรียบร้อย ขอบคุณที่ใช้บริการครับ!',
      );
      return;
    }
    if (!airAndBrakesDone) {
      onUpdateRental(
        rental,
        0,
        0,
        '🔧 กรุณาเติมลมยางและตรวจผ้าเบรกให้ครบก่อนปล่อยเช่าจักรยาน!',
      );
      return;
    }
    if (progress.baht < 40) {
      onUpdateRental(rental, 0, 0, 'เงินไม่พอเช่าจักรยาน (ค่าเช่า ฿40)');
      return;
    }
    onUpdateRental(
      { ...rental, bikeRented: true, mudLevel: Math.max(rental.mudLevel, 65) },
      -40,
      15,
      '🚲 เช่าจักรยานเวียงเหนือสำเร็จ! เปิดบริการตลอด ๒๔ ชม.',
    );
  };

  const handleRentBoat = () => {
    if (!boatStatus.open) {
      onUpdateRental(rental, 0, 0, boatStatus.reasonTh || 'เรือพายปิดให้บริการชั่วคราว');
      return;
    }
    if (rental.boatRented) {
      onUpdateRental(
        { ...rental, boatRented: false },
        0,
        0,
        'นำเรือพายเข้าจอดเทียบท่าเรียบร้อยแล้ว!',
      );
      return;
    }
    if (progress.baht < 60) {
      onUpdateRental(rental, 0, 0, 'เงินไม่พอเช่าเรือพาย (ค่าเช่า ฿60)');
      return;
    }
    onUpdateRental(
      { ...rental, boatRented: true },
      -60,
      20,
      '🚣 เช่าเรือพายชมคลองเรียบร้อย! (เปิด 06:00–20:00 น.)',
    );
  };

  const handleWashBike = () => {
    if (rental.mudLevel <= 0) {
      // Allow splashing a quick muddy ride simulation so player can test/wash anytime
      onUpdateRental(
        { ...rental, mudLevel: 70 },
        0,
        0,
        '💦 นำจักรยานลุยทางดินหลังฝนตก รถเลอะโคลนแล้ว พร้อมล้างทำความสะอาด!',
      );
      return;
    }
    onUpdateRental(
      { ...rental, mudLevel: 0 },
      50,
      20,
      '🫧 ล้างโคลนจักรยานเงาวับเหมือนใหม่! รับทิป +฿50',
    );
  };

  const handleMorningRide = () => {
    if (rental.morningBreakfastDone) return;
    const bonus = isMorningTime ? 110 : 55;
    onUpdateRental(
      { ...rental, morningBreakfastDone: true, bikeRented: true },
      bonus,
      30,
      isMorningTime
        ? `🥐 ปั่นรับลมไปซื้ออาหารเช้าทันช่วงเช้า! รับโบนัสพิเศษ +฿${bonus}`
        : `🥐 ปั่นไปแวะร้านอาหารเช้าเรียบร้อย (+฿${bonus} • ช่วง 05:30–10:30 น. ได้โบนัส 2 เท่า!)`,
    );
  };

  const handleScenicCheckin = (spot: (typeof SCENIC_SPOTS)[number]) => {
    if (rental.secretCheckinsDone.includes(spot.id)) return;
    const rightTime = spot.checkHours(hour);
    const reward = rightTime ? spot.rewardBaht : Math.round(spot.rewardBaht * 0.4);
    onUpdateRental(
      {
        ...rental,
        secretCheckinsDone: [...rental.secretCheckinsDone, spot.id],
      },
      reward,
      rightTime ? 35 : 12,
      rightTime
        ? `✨ เช็กอินลับ "${spot.labelTh}" ตรงเวลาทอง! รับรางวัล +฿${reward}`
        : `📍 เช็กอิน "${spot.labelTh}" แล้ว (+฿${reward} • มาช่วง ${spot.timeWindowTh} ได้รางวัลเต็ม)`,
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      style={{ backgroundColor: 'rgba(10, 6, 4, 0.86)' }}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border-2 border-amber-400/90 shadow-2xl"
        style={{ backgroundColor: 'rgba(26, 16, 10, 0.99)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/40 px-5 py-4">
          <div>
            <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-amber-300">
              🚲 ร้านเช่าจักรยาน & เรือพายเวียงเหนือ
            </h2>
            <p className="font-lanna-body text-xs sm:text-sm text-amber-100/80">
              จักรยานเปิด ๒๔ ชม. • เรือพายเปิด 06:00–20:00 น. • เงินคงเหลือ ฿{Math.round(progress.baht).toLocaleString()}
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

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Rental Counters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl border border-emerald-500/60 bg-emerald-950/50 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-lanna-ui text-base font-bold text-emerald-200">🚲 จักรยานเช่า</span>
                <span className="rounded-lg bg-emerald-600/80 px-2 py-0.5 text-[11px] font-bold text-white">
                  เปิด ๒๔ ชม.
                </span>
              </div>
              <p className="text-xs text-emerald-100/85">
                ปั่นเที่ยวได้ทั้งกลางวันและใต้แสงจันทร์ ค่าเช่า ฿40/รอบ
              </p>
              <button
                type="button"
                onClick={handleRentBike}
                className={`w-full rounded-xl py-2 font-lanna-ui text-sm font-bold transition ${
                  rental.bikeRented
                    ? 'bg-stone-700 text-amber-200 hover:bg-stone-600'
                    : 'bg-emerald-500 text-stone-950 hover:bg-emerald-400'
                }`}
              >
                {rental.bikeRented ? 'คืนจักรยานเช่า' : 'เช่าจักรยาน (฿40)'}
              </button>
            </div>

            <div
              className={`rounded-2xl border p-4 space-y-2.5 ${
                boatStatus.open
                  ? 'border-sky-500/60 bg-sky-950/50'
                  : 'border-rose-500/50 bg-stone-900/80'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-lanna-ui text-base font-bold text-sky-200">🚣 เรือพายชมคลอง</span>
                <span
                  className={`rounded-lg px-2 py-0.5 text-[11px] font-bold text-white ${
                    boatStatus.open ? 'bg-sky-600/80' : 'bg-rose-700/90'
                  }`}
                >
                  {boatStatus.open ? 'เปิด 06:00–20:00' : 'ปิดช่วงดึก'}
                </span>
              </div>
              <p className="text-xs text-sky-100/85">
                {boatStatus.open
                  ? 'ล่องเรือชมธรรมชาติริมคลองและดอกบัว ค่าเช่า ฿60/รอบ'
                  : 'เรือพายปิดให้บริการหลัง 20:00 น. เพื่อความปลอดภัย แนะนำเช่าจักรยานแทน'}
              </p>
              <button
                type="button"
                disabled={!boatStatus.open && !rental.boatRented}
                onClick={handleRentBoat}
                className={`w-full rounded-xl py-2 font-lanna-ui text-sm font-bold transition ${
                  rental.boatRented
                    ? 'bg-stone-700 text-amber-200 hover:bg-stone-600'
                    : boatStatus.open
                    ? 'bg-sky-400 text-stone-950 hover:bg-sky-300'
                    : 'bg-stone-800 text-stone-400 cursor-not-allowed'
                }`}
              >
                {rental.boatRented
                  ? 'นำเรือเข้าเทียบท่า'
                  : boatStatus.open
                  ? 'เช่าเรือพาย (฿60)'
                  : 'เปิดอีกครั้ง 06:00 น.'}
              </button>
            </div>
          </div>

          {/* 5 Interactive Bike Quests */}
          <div className="space-y-2.5">
            <h3 className="font-lanna-ui text-lg font-bold text-amber-300">
              📋 ภารกิจจักรยานเวียงเหนือ (๕ ภารกิจ)
            </h3>

            {/* Quest 1: Pump Air & Check Brakes */}
            <div className="rounded-2xl border border-amber-500/40 bg-stone-900/90 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="font-lanna-ui text-sm font-bold text-amber-100">
                  1. เติมลมยาง & ตรวจสภาพเบรกก่อนออกเดินทาง
                </div>
                <span className={`text-xs font-bold ${airAndBrakesDone ? 'text-emerald-400' : 'text-amber-300'}`}>
                  {airAndBrakesDone ? '✅ สำเร็จ' : 'รางวัล +฿60'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={rental.airChecked}
                  onClick={handlePumpAir}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                    rental.airChecked
                      ? 'bg-emerald-900/70 text-emerald-300'
                      : 'bg-amber-500 text-stone-950 hover:bg-amber-400'
                  }`}
                >
                  {rental.airChecked ? '✓ เติมลมยางแล้ว' : '💨 เติมลมยาง'}
                </button>
                <button
                  type="button"
                  disabled={rental.brakesChecked}
                  onClick={handleCheckBrakes}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                    rental.brakesChecked
                      ? 'bg-emerald-900/70 text-emerald-300'
                      : 'bg-amber-500 text-stone-950 hover:bg-amber-400'
                  }`}
                >
                  {rental.brakesChecked ? '✓ ตรวจเบรกแล้ว' : '🛠️ ตรวจผ้าเบรก'}
                </button>
              </div>
            </div>

            {/* Quest 2: Wash Muddy Bike */}
            <div className="rounded-2xl border border-amber-500/40 bg-stone-900/90 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="font-lanna-ui text-sm font-bold text-amber-100">
                  2. ล้างทำความสะอาดจักรยานที่เลอะโคลน
                </div>
                <span className="text-xs font-bold text-amber-300">
                  ความเลอะ {rental.mudLevel}% • +฿50
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-800">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${rental.mudLevel}%`,
                    backgroundColor: rental.mudLevel > 0 ? '#92400e' : '#10b981',
                  }}
                />
              </div>
              <button
                type="button"
                onClick={handleWashBike}
                className="rounded-xl bg-sky-500 px-3.5 py-1.5 text-xs font-bold text-stone-950 hover:bg-sky-400"
              >
                {rental.mudLevel > 0 ? '🫧 ฉีดน้ำล้างโคลน (+฿50)' : '💦 ไปปั่นลุยทางดินให้เลอะโคลน'}
              </button>
            </div>

            {/* Quest 3: Retrieve Stray Guest Bikes */}
            <div className="rounded-2xl border border-amber-500/40 bg-stone-900/90 p-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="font-lanna-ui text-sm font-bold text-amber-100">
                  3. ตามเก็บจักรยานลูกค้าที่จอดทิ้งไว้รอบหมู่บ้าน
                </div>
                <p className="text-xs text-amber-100/75">
                  เดินหาจักรยานลูกค้าสีฟ้า/แดงที่จอดอยู่นอกร้านในหมู่บ้านแล้วกดเก็บคืน ({rental.retrievedGuestBikes.length}/2 คัน)
                </p>
              </div>
              <span
                className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold ${
                  guestBikesDone ? 'bg-emerald-900/80 text-emerald-300' : 'bg-amber-950 text-amber-300 border border-amber-500/50'
                }`}
              >
                {guestBikesDone ? '✅ ครบ 2/2' : `${rental.retrievedGuestBikes.length}/2`}
              </span>
            </div>

            {/* Quest 4: Morning Breakfast Ride */}
            <div className="rounded-2xl border border-amber-500/40 bg-stone-900/90 p-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="font-lanna-ui text-sm font-bold text-amber-100">
                  4. ปั่นจักรยานไปซื้ออาหารเช้ายามรุ่งอรุณ
                </div>
                <p className="text-xs text-amber-100/75">
                  ช่วงโบนัส 2 เท่า: 05:30–10:30 น. {isMorningTime ? '(ตอนนี้เป็นช่วงเช้า!)' : '(ออกปั่นตอนนี้ก็ได้รางวัล)'}
                </p>
              </div>
              <button
                type="button"
                disabled={rental.morningBreakfastDone}
                onClick={handleMorningRide}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold ${
                  rental.morningBreakfastDone
                    ? 'bg-emerald-900/80 text-emerald-300'
                    : 'bg-amber-500 text-stone-950 hover:bg-amber-400'
                }`}
              >
                {rental.morningBreakfastDone ? '✅ สำเร็จ' : '🥐 ออกปั่นเลย'}
              </button>
            </div>

            {/* Quest 5: Secret Time-of-Day Scenic Check-In Rides */}
            <div className="rounded-2xl border border-amber-500/40 bg-stone-900/90 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="font-lanna-ui text-sm font-bold text-amber-100">
                  5. จุดเช็กอินลับตามช่วงเวลา ({scenicDoneCount}/{SCENIC_SPOTS.length})
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SCENIC_SPOTS.map((spot) => {
                  const done = rental.secretCheckinsDone.includes(spot.id);
                  const activeNow = spot.checkHours(hour);
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      disabled={done}
                      onClick={() => handleScenicCheckin(spot)}
                      className={`rounded-xl border p-2.5 text-left transition ${
                        done
                          ? 'border-emerald-500/60 bg-emerald-950/60 text-emerald-200'
                          : activeNow
                          ? 'border-amber-400 bg-amber-950/70 text-amber-100 hover:bg-amber-900/80'
                          : 'border-stone-700 bg-stone-950/80 text-stone-300 hover:border-amber-500/50'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>{spot.labelTh}</span>
                        <span>{done ? '✓' : activeNow ? '⭐ ตรงเวลา' : spot.timeWindowTh}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] opacity-80">{spot.hintTh} • +฿{spot.rewardBaht}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
