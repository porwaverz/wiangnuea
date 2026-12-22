import {
  CareerDef,
  LoreEntry,
  NpcDef,
  OriginId,
  QuestDef,
  SiamsieFortune,
  StallDef,
  StarFairPrize,
  TrainStationDef,
  VehicleDef,
  WardrobeSelection,
  ZoneConfig,
  ZoneId,
} from './types';

// 5 Drivable Vehicles sorted cheapest -> highest price
export const VEHICLES: VehicleDef[] = [
  {
    id: 'scooter',
    nameTh: 'รถซาเล้งพ่วงข้างชาวเล (Saleng)',
    descTh: 'ซาเล้งพ่วงข้างสุดคล่องตัว ขี่เลาะชายหาด ตลาดเช้า และสวนยางสบาย แถมกันฝนแดดได้ด้วย!',
    price: 450,
    maxSpeed: 12.0,
    primaryColor: '#0ea5e9',
    accentColor: '#fbbf24',
    tierLabelTh: 'บก • เริ่มต้นสุดคุ้ม (Lv.1+)',
    requiredLevel: 1,
  },
  {
    id: 'pickup',
    nameTh: 'รถกระบะยกสูงขนยาง-ผลไม้',
    descTh: 'กระบะช่วงล่างแกร่ง ลุยสวนยาง สวนทุเรียน และถนนเลียบทะเลอ่าวไทยแบบไม่หวั่นฝน!',
    price: 1800,
    maxSpeed: 14.5,
    primaryColor: '#0284c7',
    accentColor: '#f8fafc',
    tierLabelTh: 'บก • ลุยสวนยาง (Lv.2+)',
    requiredLevel: 2,
  },
  {
    id: 'sedan',
    nameTh: 'เรือหางยาวชาวเล (Long-Tail Boat)',
    descTh: 'เรือหางยาวหัวเรือผูกผ้าเจ็ดสี ขับฝ่าทะเลอันดามันและป่าโกงกางข้ามน้ำได้จริง!',
    price: 3400,
    maxSpeed: 15.8,
    primaryColor: '#b45309',
    accentColor: '#2dd4bf',
    tierLabelTh: 'น้ำ • ข้ามทะเลได้! (Lv.3+)',
    requiredLevel: 3,
  },
  {
    id: 'benz',
    nameTh: 'เรือสปีดโบ๊ทอันดามัน',
    descTh: 'สปีดโบ๊ทท้องวีสีขาว-ฟ้าคราม พุ่งแหวกเกลียวคลื่นอันดามันสู่หน้าผาหินปูนสุดมันส์!',
    price: 6800,
    maxSpeed: 18.2,
    primaryColor: '#f8fafc',
    accentColor: '#0284c7',
    tierLabelTh: 'น้ำ • เร็วแรงหรู (Lv.4+)',
    requiredLevel: 4,
  },
  {
    id: 'ferrari',
    nameTh: 'สปีดโบ๊ทซุปเปอร์จีที (Super GT)',
    descTh: 'สปีดโบ๊ทแดงเพลิงเครื่องยนต์คู่ แรงสุดในแดนใต้! ระวังขับเร็วโดนทักว่าหัวใจจะวาย!',
    price: 12500,
    maxSpeed: 22.0,
    primaryColor: '#dc2626',
    accentColor: '#fbbf24',
    tierLabelTh: 'น้ำ • ตำนานความเร็ว (Lv.5+)',
    requiredLevel: 5,
  },
];

export const ORIGINS: Array<{
  id: OriginId;
  nameTh: string;
  descTh: string;
  houseDecorTh: string;
  accentColor: string;
  defaultWardrobe: WardrobeSelection;
}> = [
  {
    id: 'china',
    nameTh: 'ลูกหลานมังกร (จีน)',
    descTh: 'นักเดินทางผู้รักชาอู่หลงและศิลปะโคมแดง ผสมผสานเข้ากับเรือนไม้สักล้านนาอย่างกลมกลืน',
    houseDecorTh: 'เรือนไม้สักแต่งโคมแดงจีนโบราณ ผ้าม่านไหม และภาพวาดพู่กันจีน',
    accentColor: '#dc2626',
    defaultWardrobe: {
      hairStyleId: 'hair_bun_lanna',
      hairColor: '#1a1412',
      topId: 'top_lanna_silk',
      topColor: '#b83b3b',
      bottomId: 'bottom_sinh_gold',
      bottomColor: '#8b1e24',
      shoesAccId: 'acc_umbrella_bosang',
      shoesAccColor: '#dc2626',
      skinTone: '#f5d0b5',
    },
  },
  {
    id: 'uk',
    nameTh: 'ผู้ดีเมืองผู้ดี (อังกฤษ)',
    descTh: 'ผู้หลงใหลสวนดอกไม้เมืองหนาวและชาเอิร์ลเกรย์ริมระเบียงสายหมอก',
    houseDecorTh: 'เรือนไม้สักผสมวอลเปเปอร์พฤกษชาติอังกฤษ ผ้าม่านลูกไม้ และภาพกรอบทอง',
    accentColor: '#2563eb',
    defaultWardrobe: {
      hairStyleId: 'hair_long_waves',
      hairColor: '#8d5524',
      topId: 'top_barista_apron',
      topColor: '#3b4d6b',
      bottomId: 'bottom_pleated_skirt',
      bottomColor: '#1e3a5f',
      shoesAccId: 'acc_boots_silver',
      shoesAccColor: '#5c4033',
      skinTone: '#fbdcc4',
    },
  },
  {
    id: 'usa',
    nameTh: 'นักสำรวจเสรี (อเมริกา)',
    descTh: 'สายลุยผู้รักการผจญภัยบนดอยสูง กาแฟดริป และดนตรีโฟล์ก',
    houseDecorTh: 'เรือนไม้สักสไตล์คันทรีลอฟท์พร้อมม่านลินินและภาพถ่ายภูเขา',
    accentColor: '#d97706',
    defaultWardrobe: {
      hairStyleId: 'hair_spiky_explorer',
      hairColor: '#5c3c24',
      topId: 'top_hoodie_doi',
      topColor: '#d97706',
      bottomId: 'bottom_cargo_trek',
      bottomColor: '#4b5320',
      shoesAccId: 'acc_sneakers_flower',
      shoesAccColor: '#f59e0b',
      skinTone: '#f1c27d',
    },
  },
  {
    id: 'canada',
    nameTh: 'ชาวขุนเขาเมเปิล (แคนาดา)',
    descTh: 'รักธรรมชาติ ป่าสน น้ำตก และกระท่อมไม้แสนอบอุ่นท่ามกลางอากาศหนาว',
    houseDecorTh: 'เคบินไม้สนแคนาดาผสานผ้าทอล้านนา ม่านหนากันหนาว และภาพทิวสน',
    accentColor: '#b91c1c',
    defaultWardrobe: {
      hairStyleId: 'hair_bob_cute',
      hairColor: '#6f4e37',
      topId: 'top_hoodie_doi',
      topColor: '#b91c1c',
      bottomId: 'bottom_morhom_pants',
      bottomColor: '#1e3a5f',
      shoesAccId: 'acc_boots_silver',
      shoesAccColor: '#5c4033',
      skinTone: '#f7d5ba',
    },
  },
  {
    id: 'singapore',
    nameTh: 'นักชิมเมืองสิงโต (สิงคโปร์)',
    descTh: 'หลงรักวัฒนธรรมอาหารเอเชีย กาดเช้า และงานคราฟต์สุดประณีต',
    houseDecorTh: 'เรือนไม้สักร่วมสมัยสไตล์เปอรานากัน ผ้าม่านมรกต และกรอบลายคราม',
    accentColor: '#059669',
    defaultWardrobe: {
      hairStyleId: 'hair_twintails',
      hairColor: '#1f1b24',
      topId: 'top_morhom',
      topColor: '#0f766e',
      bottomId: 'bottom_sinh_indigo',
      bottomColor: '#2563eb',
      shoesAccId: 'acc_sneakers_flower',
      shoesAccColor: '#10b981',
      skinTone: '#eec39a',
    },
  },
  {
    id: 'southern_thai',
    nameTh: 'เด็กใต้ใจถึง (ปักษ์ใต้)',
    descTh: 'พี่น้องแดนใต้ผู้พกความจริงใจ มาเรียนรู้ภาษาคำเมืองและอาหารเหนือสุดลำ',
    houseDecorTh: 'เรือนไม้สักปนเรือนปั้นหยาใต้ ผ้าม่านปาเต๊ะ และกรอบรูปทะเลใต้',
    accentColor: '#ca8a04',
    defaultWardrobe: {
      hairStyleId: 'hair_bob_cute',
      hairColor: '#1c1917',
      topId: 'top_morhom',
      topColor: '#233c63',
      bottomId: 'bottom_sinh_gold',
      bottomColor: '#ca8a04',
      shoesAccId: 'acc_sandals_straw',
      shoesAccColor: '#c29b61',
      skinTone: '#d9a477',
    },
  },
];

export const ZONES: Record<ZoneId, ZoneConfig> = {
  village: {
    id: 'village',
    nameTh: 'ชุมชนชาวเลอ่าวอันดามัน',
    subtitleTh: 'ฝั่งอันดามัน • ลานธรรมะธีมงานบุญ (เซียมซี & เช็กดวง) ท่าเรือหางยาว โชว์รูมรถ-เรือ และสถานี BTS ลอยฟ้า',
    closesInRain: false,
    spawnPos: [0, 14],
    housePos: [-28, -4],
    houseRotY: Math.PI / 2,
    landmarkPos: [0, -34],
    musicMood: 'festive',
    skyDayHex: 0x5cc3f2,
    skySunsetHex: 0xf98f5c,
    skyNightHex: 0x10223d,
    fogDensity: 0.0014,
    descriptionTh: 'หมู่บ้านชาวเลริมทะเลอันดามัน ต้นมะพร้าวเอนลม บ้านเรือนชายเล ลานธรรมะธีมงานบุญ โชว์รูมรถซาเล้ง-เรือหางยาว-สปีดโบ๊ท และสถานี BTS อันดามัน',
  },
  waterfall: {
    id: 'waterfall',
    nameTh: 'เวิ้งหินปูนและถ้ำมรกตอันดามัน',
    subtitleTh: 'ฝั่งอันดามัน • หน้าผาหินปูนสูงตระหง่าน น้ำทะเลสีเทอร์ควอยซ์ สะพานไม้ และว่ายน้ำชมปลา (ปิดเมื่อพายุฝน)',
    closesInRain: true,
    spawnPos: [4.8, 25],
    housePos: [22, 18],
    houseRotY: -Math.PI / 2,
    landmarkPos: [0, -24],
    musicMood: 'mystic',
    skyDayHex: 0x62cbf5,
    skySunsetHex: 0xf49669,
    skyNightHex: 0x0f253f,
    fogDensity: 0.0016,
    descriptionTh: 'อ่าวหินปูนน้ำใสมรกตกลางทะเลอันดามัน ว่ายน้ำมีระลอกคลื่นได้จริง ศาลเจ้าผูกผ้าเจ็ดสี และสถานี BTS ถ้ำมรกต',
  },
  mountain: {
    id: 'mountain',
    nameTh: 'จุดชมวิวเขาตะปูอันดามัน',
    subtitleTh: 'ฝั่งอันดามัน • ยอดผาหินปูนริมทะเล วัดยอดเขาลานธรรมะ ถ้ำสมุนไพร และสถานี BTS เขาตะปู',
    closesInRain: true,
    spawnPos: [-6, 26],
    housePos: [-26, -4],
    houseRotY: Math.PI / 2,
    landmarkPos: [14, -28],
    musicMood: 'mystic',
    skyDayHex: 0x7fd2f7,
    skySunsetHex: 0xf7a072,
    skyNightHex: 0x11233e,
    fogDensity: 0.0013,
    descriptionTh: 'หน้าผาหินปูนและจุดชมวิวพาโนรามาเห็นทะเลอันดามันกว้างไกล วัดยอดเขา ถ้ำลับ และตราประทับแดนใต้',
  },
  oldtown: {
    id: 'oldtown',
    nameTh: 'ย่านชิโนโปรตุกีสเมืองใต้',
    subtitleTh: 'ฝั่งอ่าวไทย • ตึกชิโนสีพาสเทล หอดูดาว ห้างหรูชายเล และสถานี MRT ใต้ดิน',
    closesInRain: false,
    spawnPos: [0, 22],
    housePos: [30, -14],
    houseRotY: -Math.PI / 2,
    landmarkPos: [0, -18],
    musicMood: 'market',
    skyDayHex: 0x79cbf4,
    skySunsetHex: 0xf59b70,
    skyNightHex: 0x142442,
    fogDensity: 0.0014,
    descriptionTh: 'ย่านเมืองเก่าชิโนโปรตุกีสสีสดใส ห้างพลาซ่าเมืองใต้ หอดูดาวริมชายฝั่ง และทางเชื่อม MRT ใต้ดิน',
  },
  morning_market: {
    id: 'morning_market',
    nameTh: 'ตลาดเช้าชายเลอ่าวไทย',
    subtitleTh: 'ฝั่งอ่าวไทย • เปิด 04:00–08:30 น. ติ่มซำ โกปี้ ปลาสด แกงไตปลา และสถานี MRT ตลาดเช้า',
    openHour: 4,
    closeHour: 8.5,
    closesInRain: false,
    spawnPos: [0, 24],
    housePos: [-25, -18],
    houseRotY: 0,
    landmarkPos: [0, 0],
    musicMood: 'market',
    skyDayHex: 0x9cd6f7,
    skySunsetHex: 0xf29f75,
    skyNightHex: 0x162642,
    fogDensity: 0.0017,
    descriptionTh: 'ตลาดเช้าคึกคักริมอ่าวไทย อาหารเช้าแดนใต้รสจัดจ้าน คาเฟ่โกปี้โบราณ และสถานี MRT ใต้ดินฝั่งอ่าวไทย',
  },
  night_market: {
    id: 'night_market',
    nameTh: 'ตลาดนัดคนเดินและงานบุญปักษ์ใต้',
    subtitleTh: 'ฝั่งอ่าวไทย • เปิด 15:00–21:30 น. เวทีโนรา-ดนตรีสด ชิงช้าสวรรค์ ม้าหมุน และซุ้มสอยดาว',
    openHour: 15,
    closeHour: 21.5,
    closesInRain: false,
    spawnPos: [0, 25],
    housePos: [26, 14],
    houseRotY: -Math.PI / 2,
    landmarkPos: [0, -14],
    musicMood: 'festive',
    skyDayHex: 0xf0c9de,
    skySunsetHex: 0xf08c6b,
    skyNightHex: 0x1b1e44,
    fogDensity: 0.0015,
    descriptionTh: 'งานบุญยามค่ำแห่งปักษ์ใต้ ดนตรีพื้นบ้านสนุกสนาน อาหารใต้หรอยแรงนิ ซุ้มสอยดาว และชิงช้าสวรรค์ริมทะเล',
  },
  homestay: {
    id: 'homestay',
    nameTh: 'สวนยาง สวนผลไม้ และบ้านชาวสวน',
    subtitleTh: 'ฝั่งอ่าวไทย • แถวต้นยางพารา ทุเรียน มังคุด คาเฟ่โกปี้ ท่าเรือ และสถานี MRT สวนยาง',
    closesInRain: false,
    spawnPos: [0, 22],
    housePos: [-20, -16],
    houseRotY: Math.PI / 2,
    landmarkPos: [14, -14],
    musicMood: 'serene',
    skyDayHex: 0x79d4ee,
    skySunsetHex: 0xf3a37b,
    skyNightHex: 0x10283e,
    fogDensity: 0.0015,
    descriptionTh: 'พื้นที่เกษตรกรรมฝั่งอ่าวไทย เต็มไปด้วยต้นยางพารา สวนทุเรียน มังคุด คาเฟ่ชาวสวน ร้านเช่าเรือ-จักรยาน และบ่อน้ำร้อน',
  },
  flower_garden: {
    id: 'flower_garden',
    nameTh: 'ป่าโกงกางและเกาะปะการัง',
    subtitleTh: 'ฝั่งอันดามัน • ป่าชายเลนรากค้ำยัน สะพานไม้ชมทะเล จุดพายเรือ และสถานี BTS โกงกาง',
    closesInRain: false,
    spawnPos: [0, 22],
    housePos: [-24, -14],
    houseRotY: Math.PI / 2,
    landmarkPos: [0, -8],
    musicMood: 'serene',
    skyDayHex: 0x6dd2f2,
    skySunsetHex: 0xf6a481,
    skyNightHex: 0x112a40,
    fogDensity: 0.0014,
    descriptionTh: 'ป่าโกงกางเขียวชอุ่มริมทะเลอันดามัน เชื่อมเกาะปะการังด้วยเรือหางยาวและสปีดโบ๊ท พร้อมสะพานไม้ถ่ายรูปสุดชิล',
  },
};

// Sorted strictly cheapest -> highest wage (basePay ascending!)
export const CAREERS: CareerDef[] = [
  { id: 'livestock_pond', nameTh: 'คนเลี้ยงไก่พื้นเมืองและบ่อปลา', roleDescTh: 'ดูแลไก่พื้นเมืองและจับปลาในบ่อหมู่บ้าน', basePay: 195, zoneHint: 'village', miniGameId: 'temple_fair', badgeIcon: '🐟', openHour: 6, closeHour: 17, shiftLabelTh: 'กะกลางวัน', shiftWindowTh: '06:00–17:00 น.' },
  { id: 'farmer_terrace', nameTh: 'เกษตรกรทำนาและสวนผลไม้', roleDescTh: 'เก็บเกี่ยวข้าว ไร่สตรอว์เบอร์รี และสวนส้มดอย', basePay: 200, zoneHint: 'mountain', miniGameId: 'brew_herbs', badgeIcon: '🍓', openHour: 6, closeHour: 18, shiftLabelTh: 'กะเช้า-เย็น', shiftWindowTh: '06:00–18:00 น.' },
  { id: 'market_vendor', nameTh: 'พ่อค้า/แม่ค้ากาดเช้า-ถนนคนเดิน', roleDescTh: 'เปิดแผงขายอาหารและของฝากประจำตลาด', basePay: 210, zoneHint: 'night_market', miniGameId: 'cook_nam_prik', badgeIcon: '🏮', openHour: 15, closeHour: 22, shiftLabelTh: 'กะเย็น-ค่ำ', shiftWindowTh: '15:00–22:00 น.' },
  { id: 'chef_lanna', nameTh: 'พ่อครัว/แม่ครัวอาหารเหนือ', roleDescTh: 'ตำน้ำพริกและปรุงสำรับขันโตกพื้นเมือง', basePay: 220, zoneHint: 'village', miniGameId: 'cook_nam_prik', badgeIcon: '🍲', openHour: 7, closeHour: 20, shiftLabelTh: 'กะเช้า-ค่ำ', shiftWindowTh: '07:00–20:00 น.' },
  { id: 'musician_parttime', nameTh: 'นักดนตรีสะล้อ-ซึงอาสา', roleDescTh: 'บรรเลงเพลงพื้นเมืองงานปอยและถนนคนเดิน', basePay: 230, zoneHint: 'night_market', miniGameId: 'rhythm_salo_sueng', badgeIcon: '🎵', openHour: 16, closeHour: 23, shiftLabelTh: 'กะค่ำคืน', shiftWindowTh: '16:00–23:00 น.' },
  { id: 'barista_doi', nameTh: 'บาริสต้าและนักคั่วกาแฟดอย', roleDescTh: 'คั่วเมล็ดอาราบิก้าและดริปกาแฟหอมกรุ่น', basePay: 240, zoneHint: 'homestay', miniGameId: 'arrange_khantoke', badgeIcon: '☕', openHour: 7, closeHour: 19, shiftLabelTh: 'กะคาเฟ่', shiftWindowTh: '07:00–19:00 น.' },
  { id: 'radio_repair', nameTh: 'ช่างซ่อมวิทยุโบราณเมืองเก่า', roleDescTh: 'กู้คืนเครื่องรับวิทยุชุมชนและตู้เซฟเก่าในเมือง', basePay: 245, zoneHint: 'oldtown', miniGameId: 'repair_radio', badgeIcon: '📻', openHour: 9, closeHour: 20, shiftLabelTh: 'กะกลางวัน', shiftWindowTh: '09:00–20:00 น.' },
  { id: 'artist_silver', nameTh: 'ศิลปินวาดโปสการ์ดและเครื่องเงิน', roleDescTh: 'สร้างสรรค์ภาพวิวภาคเหนือและสลักเครื่องเงิน', basePay: 250, zoneHint: 'morning_market', miniGameId: 'rhythm_salo_sueng', badgeIcon: '🎨', openHour: 4, closeHour: 12, shiftLabelTh: 'กะเช้าตรู่', shiftWindowTh: '04:00–12:00 น.' },
  { id: 'elephant_guide', nameTh: 'ควาญช้างและมัคคุเทศก์ปางช้าง', roleDescTh: 'พาชมปางช้างอย่างอ่อนโยนและเล่าประวัติล้านนา', basePay: 255, zoneHint: 'village', miniGameId: 'rhythm_salo_sueng', badgeIcon: '🐘', openHour: 8, closeHour: 17, shiftLabelTh: 'กะกลางวัน', shiftWindowTh: '08:00–17:00 น.' },
  { id: 'weaver_master', nameTh: 'สล่าช่างทอผ้าตีนจก', roleDescTh: 'ทอผ้าซิ่นตีนจกและตุงมงคลบนกี่กระตุก', basePay: 260, zoneHint: 'village', miniGameId: 'weave_lanna', badgeIcon: '🧵', openHour: 8, closeHour: 18, shiftLabelTh: 'กะกลางวัน', shiftWindowTh: '08:00–18:00 น.' },
  { id: 'homestay_host', nameTh: 'เจ้าของโฮมสเตย์กลางหุบเขา', roleDescTh: 'ต้อนรับนักท่องเที่ยวหน้าหนาวและดูแลบ่อน้ำพุร้อน', basePay: 270, zoneHint: 'homestay', miniGameId: 'arrange_khantoke', badgeIcon: '🏡', openHour: 0, closeHour: 24, shiftLabelTh: 'เปิดตลอดวัน', shiftWindowTh: '00:00–24:00 น.' },
  { id: 'herbal_doctor', nameTh: 'หมอยาสมุนไพรพื้นบ้าน', roleDescTh: 'ปรุงโอสถทิพย์จากสมุนไพรหายากบนดอย', basePay: 280, zoneHint: 'mountain', miniGameId: 'brew_herbs', badgeIcon: '🌿', openHour: 7, closeHour: 19, shiftLabelTh: 'กะกลางวัน', shiftWindowTh: '07:00–19:00 น.' },
  { id: 'treasure_explorer', nameTh: 'นักสำรวจและล่าสมบัติลี้ลับ', roleDescTh: 'ไขปริศนาถ้ำ น้ำตก และศาลโบราณทั่วเวียงเหนือ', basePay: 320, zoneHint: 'waterfall', miniGameId: 'crack_safe', badgeIcon: '🧭', openHour: 20, closeHour: 4, shiftLabelTh: 'กะดึกพิเศษ', shiftWindowTh: '20:00–04:00 น.' },
];

export const STALLS: StallDef[] = [
  // 10 กาดเช้า Stalls
  { id: 'mm_malai', nameTh: '1. ร้านพวงมาลัยวันพระแม่จันทร์', signShortTh: 'พวงมาลัยแม่จันทร์', merchandiseKind: 'amulet', ownerTh: 'แม่จันทร์', zone: 'morning_market', offsetX: -12, offsetZ: -16, colorHex: '#facc15', greetingKm: 'สวัสดีเจ้า รับพวงมาลัยมะลิหอมๆ ไปไหว้พระก่เจ้า?', itemIds: ['amulet_malai', 'amulet_incense_sacred', 'amulet_yipeng_lantern'] },
  { id: 'mm_soy', nameTh: '2. ร้านน้ำเต้าหู้ปาท่องโก๋โจ๊ก', signShortTh: 'น้ำเต้าหู้-โจ๊กป้าคำหล้า', merchandiseKind: 'coffee', ownerTh: 'ป้าคำหล้า', zone: 'morning_market', offsetX: -12, offsetZ: -8, colorHex: '#fb923c', greetingKm: 'อุ่นๆ ฮ้อนๆ เลยเจ้า โจ๊กหมูสับกับน้ำเต้าหู้ปาท่องโก๋!', itemIds: ['food_nam_taohu', 'food_jok_moo', 'food_nam_samunprai'] },
  { id: 'mm_mooping', nameTh: '3. ร้านข้าวเหนียวหมูปิ้งลุงสม', signShortTh: 'หมูปิ้งข้าวเหนียวลุงสม', merchandiseKind: 'food', ownerTh: 'ลุงสม', zone: 'morning_market', offsetX: -12, offsetZ: 0, colorHex: '#ef4444', greetingKm: 'หมูปิ้งเตาถ่านหอมๆ กิ๋นกับข้าวเหนียวเขี้ยวงูฮ้อนๆ เน้อ!', itemIds: ['food_moo_ping_sticky', 'ing_sticky_rice'] },
  { id: 'mm_minimart', nameTh: '4. ร้านสะดวกซื้อ มินิมาร์ทเวียงเหนือ', signShortTh: 'สะดวกซื้อ ๒๔ ชม.', merchandiseKind: 'convenience', ownerTh: 'น้องเอื้อง', zone: 'morning_market', offsetX: -12, offsetZ: 8, colorHex: '#0ea5e9', greetingKm: 'ยินดีต้อนรับเข้าร้านสะดวกซื้อเจ้า! มีขนม เครื่องดื่ม บะหมี่ถ้วย และของใช้ครบเลย!', itemIds: ['conv_instant_cup', 'conv_onigiri_larb', 'conv_soda_lychee', 'conv_tea_bottled', 'conv_snack_chips', 'tool_fish_bucket', 'tool_mortar_stone'] },
  { id: 'mm_souvenir', nameTh: '5. ร้านของฝากภาคเหนือแท้', signShortTh: 'ของฝากแม่บัวผัน', merchandiseKind: 'souvenir', ownerTh: 'แม่บัวผัน', zone: 'morning_market', offsetX: -12, offsetZ: 16, colorHex: '#f43f5e', greetingKm: 'ของฝากลำๆ ทั้งนั้น ข้าวซอยตัด น้ำพริกอ่อง ข้าวปุกงา ข้าวแต๋น ขนมจ๊อก!', itemIds: ['food_khao_soi_tat', 'food_nam_prik_ong', 'food_nam_prik_num', 'food_khao_puk_nga', 'food_khao_tan', 'food_khanom_jok'] },
  { id: 'mm_postcard', nameTh: '6. แผงโปสการ์ดคุณลุงศิลปิน', signShortTh: 'โปสการ์ดล้านนา', merchandiseKind: 'souvenir', ownerTh: 'คุณลุงศิลปิน', zone: 'morning_market', offsetX: 12, offsetZ: -16, colorHex: '#a855f7', greetingKm: 'ลุงวาดเองกับมือทุกใบ ลองเลือกดูโปสการ์ดความทรงจำล้านนาสิลูก!', itemIds: ['postcard_uncle_doi', 'trophy_temple_fair_bear'] },
  { id: 'mm_salapao', nameTh: '7. ร้านซาลาเปานึ่งไผ่', signShortTh: 'ซาลาเปาอาเจ็กเปา', merchandiseKind: 'food', ownerTh: 'อาเจ็กเปา', zone: 'morning_market', offsetX: 12, offsetZ: -8, colorHex: '#f59e0b', greetingKm: 'ซาลาเปานุ่มๆ ควันฉุย มาใหม่ๆ จากซึ้งไม้ไผ่เลย!', itemIds: ['food_salapao_doi', 'food_nam_taohu'] },
  { id: 'mm_laab', nameTh: '8. ร้านลาบคั่ว-ลาบดิบลุงหนาน', signShortTh: 'ลาบคั่วลุงหนาน', merchandiseKind: 'food', ownerTh: 'ลุงหนาน', zone: 'morning_market', offsetX: 12, offsetZ: 0, colorHex: '#b91c1c', greetingKm: 'ลาบคั่วใส่มะแขว่นหอมขนาด หรือจะเอาลาบดิบสูตรโบราณก็มีเน้อ!', itemIds: ['food_laab_khua', 'food_laab_dib', 'ing_curry_paste'] },
  { id: 'mm_ngiao', nameTh: '9. ร้านขนมจีนน้ำเงี้ยวไส้อั่ว', signShortTh: 'น้ำเงี้ยว-ไส้อั่วป้าแสง', merchandiseKind: 'food', ownerTh: 'ป้าแสง', zone: 'morning_market', offsetX: 12, offsetZ: 8, colorHex: '#ec4899', greetingKm: 'น้ำเงี้ยวดอกงิ้วเข้มข้น กิ๋นคู่ไส้อั่วสมุนไพรลำแต๊ๆ เจ้า!', itemIds: ['food_khanom_jeen_nam_ngiao', 'food_sai_ua', 'food_khao_soi_kai'] },
  { id: 'mm_veggie', nameTh: '10. แผงผักสดดอยอินทนนท์', signShortTh: 'ผักสดดอยแม่ก๋องคำ', merchandiseKind: 'herb', ownerTh: 'แม่ก๋องคำ', zone: 'morning_market', offsetX: 12, offsetZ: 16, colorHex: '#22c55e', greetingKm: 'ผักสดเก็บจากสวนเช้านี้ พริกหนุ่ม กระเทียม หอมแดง มะเขือส้ม ข้าวเหนียวครบเลย!', itemIds: ['ing_prik_num', 'ing_garlic_lamphun', 'ing_shallot', 'ing_kapi', 'ing_tomato_doi', 'ing_sticky_rice', 'herb_chiang_da'] },

  // Night Market Stalls (ตลาดเย็นถนนคนเดิน)
  { id: 'nm_khaokaeng', nameTh: 'ร้านข้าวแกงเมืองอิ่มสุข', signShortTh: 'ข้าวแกง-ขันโตกป้าแก้ว', merchandiseKind: 'food', ownerTh: 'ป้าแก้ว', zone: 'night_market', offsetX: -12, offsetZ: -6, colorHex: '#f97316', greetingKm: 'แวะกิ๋นข้าวแกงเมืองอุ่นๆ ก่อนฟังเพลงบนเวทีเน้อ!', itemIds: ['food_khao_kaeng', 'food_khantoke_royal', 'food_khao_soi_kai', 'ing_sticky_rice'] },
  { id: 'nm_drinks', nameTh: 'ร้านน้ำสมุนไพร & กาแฟเย็น', signShortTh: 'ชาสมุนไพร-กาแฟพี่ต้นน้ำ', merchandiseKind: 'coffee', ownerTh: 'พี่ต้นน้ำ', zone: 'night_market', offsetX: -12, offsetZ: 6, colorHex: '#06b6d4', greetingKm: 'น้ำเก๊กฮวย อัญชันน้ำผึ้ง หรือกาแฟดริปเย็นๆ ชื่นใจครับ!', itemIds: ['food_nam_samunprai', 'food_doi_coffee', 'conv_soda_lychee', 'conv_tea_bottled'] },
  { id: 'nm_curry', nameTh: 'ร้านพริกแกงและวัตถุดิบโบราณ', signShortTh: 'พริกแกง-ผักสดยายนวล', merchandiseKind: 'food', ownerTh: 'ยายนวล', zone: 'night_market', offsetX: 12, offsetZ: 0, colorHex: '#dc2626', greetingKm: 'พริกแกงตำมือ กะปิ พริกหนุ่ม มะเขือส้ม และข้าวเหนียวเขี้ยวงู ซื้อไปทำขันโตกได้เลยเจ้า!', itemIds: ['ing_curry_paste', 'ing_kapi', 'ing_prik_num', 'ing_tomato_doi', 'ing_sticky_rice', 'tool_mortar_stone'] },
  { id: 'nm_lanterns', nameTh: 'ร้านโคมยี่เป็งและของที่ระลึก', signShortTh: 'โคมยี่เป็งน้องฟ้าใส', merchandiseKind: 'amulet', ownerTh: 'น้องฟ้าใส', zone: 'night_market', offsetX: 12, offsetZ: 10, colorHex: '#eab308', greetingKm: 'รับโคมยี่เป็งหรือผ้าซิ่นสวยๆ กลับไปแต่งตัวไหมเจ้า?', itemIds: ['amulet_yipeng_lantern', 'textile_tin_jok', 'tool_khantoke_teak'] },

  // Village Shops
  { id: 'vl_temple_stall', nameTh: 'ร้านเครื่องบูชา-ของกิ๋นหน้าวัด', signShortTh: 'เครื่องบูชาหน้าวัด', merchandiseKind: 'amulet', ownerTh: 'ป้าคำแก้ว', zone: 'village', offsetX: -12, offsetZ: -28, colorHex: '#f59e0b', greetingKm: 'แวะรับพวงมาลัย ธูปเทียน หรือขนมพื้นบ้านก่อนเข้าวัดเน้อเจ้า!', itemIds: ['amulet_malai', 'amulet_incense_sacred', 'amulet_money_tree', 'food_khao_tan', 'food_khanom_jok'] },
  { id: 'vl_convenience', nameTh: 'ร้านสะดวกซื้อ เวียงเหนือมาร์ท ๒๔ ชม.', signShortTh: 'สะดวกซื้อ เวียงเหนือมาร์ท', merchandiseKind: 'convenience', ownerTh: 'พี่พลอยใจดี', zone: 'village', offsetX: -20, offsetZ: 22, colorHex: '#10b981', greetingKm: 'เดินเลือกหยิบของจากเชลฟ์ในร้านหรือสั่งที่นี่ได้เลยเจ้า!', itemIds: ['conv_instant_cup', 'conv_onigiri_larb', 'conv_soda_lychee', 'conv_tea_bottled', 'conv_milk_carton', 'conv_snack_chips', 'conv_herbal_balm', 'conv_raincoat'] },

  // Old Town & Grand Luxury Shopping Mall (ห้างหรูเวียงเหนือพลาซ่า)
  { id: 'ot_boutique', nameTh: 'ร้านบูติกผ้าทอตึกแถวเก่า', signShortTh: 'บูติกคุณหญิงดารา', merchandiseKind: 'textile', ownerTh: 'คุณหญิงดารา', zone: 'oldtown', offsetX: -9, offsetZ: -10, colorHex: '#a21caf', greetingKm: 'เชิญเลือกผ้าซิ่นตีนจกและเสื้อปั๊ดงานประณีตเลยเจ้า', itemIds: ['top_lanna_silk', 'bottom_sinh_gold', 'hair_bun_lanna', 'acc_umbrella_bosang', 'textile_tin_jok'] },
  { id: 'ot_convenience', nameTh: 'ร้านสะดวกซื้อ เมืองเก่า ๒๔ ชม.', signShortTh: 'สะดวกซื้อ เมืองเก่า', merchandiseKind: 'convenience', ownerTh: 'เฮียชัย', zone: 'oldtown', offsetX: 9, offsetZ: -10, colorHex: '#0284c7', greetingKm: 'ร้านสะดวกซื้อเปิดตลอด ๒๔ ชม. น้ำเย็น ข้าวปั้น และชุดกันฝนพร้อม!', itemIds: ['conv_instant_cup', 'conv_onigiri_larb', 'conv_soda_lychee', 'conv_tea_bottled', 'conv_milk_carton', 'conv_snack_chips', 'conv_raincoat'] },
  { id: 'ot_mall_fashion', nameTh: 'บูติกแฟชั่นหรูในห้างเวียงเหนือพลาซ่า', signShortTh: 'เวียงเหนือแฟชั่นมอลล์', merchandiseKind: 'mall_fashion', ownerTh: 'มาดามอลิซ', zone: 'oldtown', offsetX: -6, offsetZ: -21, colorHex: '#db2777', greetingKm: 'ยินดีต้อนรับสู่โซนแฟชั่นในห้างหรู! เลือกวูล์ฟคัท เสื้อไหมพรม กระโปรงหรู และแว่นวินเทจได้เลย!', itemIds: ['hair_wolf_cut', 'hair_messy_bun', 'top_sweater', 'top_shirt', 'bottom_long_skirt', 'bottom_jeans', 'acc_glasses', 'acc_scarf'] },
  { id: 'ot_mall_restaurant', nameTh: 'ภัตตาคารขันโตกหลวงในห้าง', signShortTh: 'ภัตตาคารขันโตกหลวง', merchandiseKind: 'mall_dining', ownerTh: 'เชฟภัทร', zone: 'oldtown', offsetX: 0, offsetZ: -22, colorHex: '#d97706', greetingKm: 'ภัตตาคารหรูประจำห้างเวียงเหนือพลาซ่า พร้อมเสิร์ฟขันโตกหลวง ลาบคั่ว และกาแฟดริปครับ!', itemIds: ['food_khantoke_royal', 'food_khao_soi_kai', 'food_laab_khua', 'food_sai_ua', 'food_doi_coffee'] },
  { id: 'ot_mall_lifestyle', nameTh: 'ช็อปของตกแต่งบ้านหรูในห้าง', signShortTh: 'เวียงเหนือไลฟ์สไตล์', merchandiseKind: 'mall_lifestyle', ownerTh: 'คุณภาคิน', zone: 'oldtown', offsetX: 6, offsetZ: -21, colorHex: '#7c3aed', greetingKm: 'ของตกแต่งบ้านไม้สัก เครื่องเงิน และของขวัญระดับพรีเมียมในห้างสรรพสินค้าครับ', itemIds: ['gift_coffee_beans', 'tool_khantoke_teak', 'amulet_yipeng_lantern', 'trophy_temple_fair_bear', 'postcard_uncle_doi'] },

  // Waterfall Shop
  { id: 'wf_shrine_shop', nameTh: 'ร้านธูปบูชาป่า & น้ำเย็นผาหลวง', signShortTh: 'ธูปบูชา-เครื่องดื่มผาหลวง', merchandiseKind: 'amulet', ownerTh: 'ลุงพรานบุญ', zone: 'waterfall', offsetX: -5, offsetZ: 14, colorHex: '#14b8a6', greetingKm: 'ก่อนเดินเข้าทางแยกน้ำตก อย่าลืมธูปเทียนบูชาศาลเจ็ดสีและน้ำเย็นนะเจ้า!', itemIds: ['amulet_incense_sacred', 'amulet_malai', 'conv_tea_bottled', 'conv_herbal_balm', 'tool_fish_bucket'] },

  // Mountain Large Souvenir Shop (ร้านของฝากใหญ่ยอดดอย)
  { id: 'mt_souvenir_hall', nameTh: 'ร้านของฝากใหญ่ยอดดอยเวียงเหนือ', signShortTh: 'ร้านของฝากใหญ่ยอดดอย', merchandiseKind: 'souvenir', ownerTh: 'แม่เฒ่าอาข่า', zone: 'mountain', offsetX: -12, offsetZ: 16, colorHex: '#e11d48', greetingKm: 'แวะร้านของฝากใหญ่ยอดดอยก๋อนลงเขาเน้อเจ้า! มีสตรอว์เบอร์รี ชาดอย ผ้าซิ่น และของที่ระลึกครบครัน!', itemIds: ['food_strawberry_fresh', 'herb_euang_phung', 'food_doi_coffee', 'gift_coffee_beans', 'textile_tin_jok', 'food_khao_soi_tat', 'conv_milk_carton', 'conv_herbal_balm'] },

  // Homestay Cafe Shop
  { id: 'hs_cafe_shop', nameTh: 'คาเฟ่ใหญ่ & ของฝากกลางหุบเขา', signShortTh: 'คาเฟ่ใหญ่กลางหุบเขา', merchandiseKind: 'coffee', ownerTh: 'อ้ายต้น', zone: 'homestay', offsetX: -10, offsetZ: 10, colorHex: '#059669', greetingKm: 'เชิญเดินเข้าคาเฟ่ใหญ่ริมหุบเขาได้เลยเจ้า กาแฟดริป ชาอู่หลง และขนมเหนือพร้อมเสิร์ฟ!', itemIds: ['food_doi_coffee', 'gift_coffee_beans', 'food_khao_puk_nga', 'conv_tea_bottled', 'textile_tung_sam_hang'] },

  // Flower Garden Shop
  { id: 'fg_flower_shop', nameTh: 'ร้านชาดอกไม้และของฝากสวนดอกไม้', signShortTh: 'ชาดอกไม้-ของฝากสวน', merchandiseKind: 'souvenir', ownerTh: 'แม่บัวแก้ว', zone: 'flower_garden', offsetX: -12, offsetZ: 10, colorHex: '#ec4899', greetingKm: 'แวะรับชาดอกอัญชัน น้ำผึ้งป่า และโปสการ์ดสวนดอกไม้เวียงเหนือกลับไปเป็นที่ระลึกเจ้า!', itemIds: ['food_nam_samunprai', 'food_doi_coffee', 'postcard_uncle_doi', 'amulet_malai', 'herb_euang_phung'] },
];

export const NPCS: NpcDef[] = [
  { id: 'npc_grandma_kham', nameTh: 'ป้าเอียด (ปราชญ์ชาวเล)', titleTh: 'ผู้เฒ่าชุมชนอันดามัน', zone: 'village', x: -11, z: -8, outfitColor: '#0284c7', sinhColor: '#b45309', greetingKm: 'ว่าไงพวกมึง! แต่ว่าวันนี้ลมทะเลดีจัง มาช่วยป้าจัดสำรับแกงไตปลากันต๊ะ!', favoriteCategory: 'food', questId: 'q_village_khantoke', miniGameTrigger: 'arrange_khantoke' },
  { id: 'npc_weaver_noi', nameTh: 'ป้าจูผ้าปาเต๊ะ', titleTh: 'ช่างผ้าปาเต๊ะและกางเกงเล', zone: 'village', x: 22, z: -1, outfitColor: '#991b1b', sinhColor: '#0e7490', greetingKm: 'แต่ว่าผ้าปาเต๊ะผืนนี้สวยหรอยแรงนิ! นั่งทอผ้าช่วยป้าได้เลย เดี๋ยวป้าจ่ายค่าแรงให้!', favoriteCategory: 'textile', questId: 'q_village_weaving', miniGameTrigger: 'weave_lanna' },
  { id: 'npc_village_monk', nameTh: 'หลวงพ่อคล้าย (ลานธรรมะงานบุญ)', titleTh: 'พระภิกษุประจำลานธรรมะ', zone: 'village', x: 0, z: -36, outfitColor: '#d97706', sinhColor: '#b45309', greetingKm: 'เจริญพรโยม แต่ว่าลานธรรมะวันนี้แยกชัด 2 จุด: ติ้วเซียมซี กับ เช็กดวงแหลงใต้ เข้ามาขอพรกันได้เลย', favoriteCategory: 'amulet', isMonk: true },
  { id: 'npc_fair_attendant', nameTh: 'น้องมุก (ซุ้มสอยดาวงานบุญใต้)', titleTh: 'ผู้ดูแลซุ้มสอยดาว', zone: 'village', x: -16, z: -18.5, outfitColor: '#ec4899', sinhColor: '#f59e0b', greetingKm: 'ว่าไงพวกมึง! แต่ว่าซุ้มสอยดาววันนี้ของแรร์เพียบ หรอยแรงนิ ลองมาสอยสักดอกแล!', favoriteCategory: 'amulet', questId: 'q_village_laab', miniGameTrigger: 'temple_fair' },
  { id: 'npc_job_recruiter', nameTh: 'บังสมชาย (จัดหางานชายเล)', titleTh: 'สำนักงานจัดหางานอันดามัน', zone: 'village', x: -4, z: -12, outfitColor: '#1e3a8a', sinhColor: '#334155', greetingKm: 'แต่ว่าอยากเปลี่ยนงานเป็นช่างเรือหรือบาริสต้าโกปี้ บอกบังได้ตลอดเลยนะน้องเหอ!', favoriteCategory: 'gift', isRecruiter: true },
  { id: 'npc_mahout_chai', nameTh: 'ลุงเดช (ผู้ดูแลอ่าวปลาและดนตรีใต้)', titleTh: 'นักดนตรีทับ-ปี่นอก', zone: 'village', x: 31, z: -12, outfitColor: '#166534', sinhColor: '#3f6212', greetingKm: 'แต่ว่าฟังเสียงทับแล้วใจเต้นแรงนิ มาลองเล่นจังหวะรองแง็งด้วยกันต๊ะ!', favoriteCategory: 'herb', miniGameTrigger: 'rhythm_salo_sueng' },
  { id: 'npc_car_dealer', nameTh: 'เสี่ยชัย (โชว์รูมรถซาเล้ง-เรือ-สปีดโบ๊ท)', titleTh: 'เจ้าของอู่รถและท่าเรืออันดามัน', zone: 'village', x: 14, z: 22.5, outfitColor: '#0369a1', sinhColor: '#1e293b', greetingKm: 'ว่าไงพวกมึง! แต่ว่าโชว์รูมนี้มีทั้งซาเล้ง กระบะ เรือหางยาว สปีดโบ๊ท และซุปเปอร์จีที ขับให้มันหิดน้องเหอ!', favoriteCategory: 'gift' },

  // Waterfall / Limestone Cove NPCs
  { id: 'npc_ranger_phupha', nameTh: 'พี่เอกอุทยานอันดามัน', titleTh: 'เจ้าหน้าที่เวิ้งหินปูนและถ้ำมรกต', zone: 'waterfall', x: -8, z: 16, outfitColor: '#0f766e', sinhColor: '#365314', greetingKm: 'แต่ว่าน้ำทะเลตรงนี้ลงว่ายได้จริงนะ มีระลอกคลื่นรอบตัวเลย ระวังอย่าไปเหยียบปะการังล่ะ!', favoriteCategory: 'amulet', questId: 'q_waterfall_offerings' },
  { id: 'npc_traveler_mai', nameTh: 'น้องฟ้า (ช่างภาพอันดามัน)', titleTh: 'ช่างภาพนักเดินทาง', zone: 'waterfall', x: 12, z: -2, outfitColor: '#0284c7', sinhColor: '#1e293b', greetingKm: 'วอย! ตาแหกแล้ว! แต่ว่าฉันทำกล้องฟิล์มหายแถวโขดหินปูนริมน้ำ ช่วยหาคืนทีนะน้องเหอ!', favoriteCategory: 'postcard', questId: 'q_waterfall_lost' },

  // Mountain / James Bond Rock Viewpoint NPCs
  { id: 'npc_mountain_guide', nameTh: 'พี่บ่าวดำ (คนนำทางเขาตะปู)', titleTh: 'ไกด์จุดชมวิวเขาตะปู', zone: 'mountain', x: -4, z: 18, outfitColor: '#0f766e', sinhColor: '#78350f', greetingKm: 'แต่ว่าขึ้นยอดเขาตะปูแล้วเห็นทะเลอันดามันชัดแจ๋วเลยนะ ลองแวะเข้าถ้ำเก็บสมุนไพรดูต๊ะ!', favoriteCategory: 'herb', questId: 'q_mountain_herbs' },
  { id: 'npc_hill_shaman', nameTh: 'หมอเฒ่าคง (ปราชญ์สมุนไพรใต้)', titleTh: 'หมอยาพื้นบ้านแดนใต้', zone: 'mountain', x: -14, z: 8, outfitColor: '#111827', sinhColor: '#dc2626', greetingKm: 'แต่ว่าขมิ้นชันและตะไคร้บนนี้ดีจัดเลย มาช่วยหมอปรุงยาแก้ลมทะเลกัน!', favoriteCategory: 'herb', questId: 'q_mountain_laplae', miniGameTrigger: 'brew_herbs' },
  { id: 'npc_mountain_monk', nameTh: 'หลวงตาโชติ (วัดยอดเขาตะปู)', titleTh: 'พระภิกษุประจำลานธรรมะยอดผา', zone: 'mountain', x: 14, z: -27, outfitColor: '#d97706', sinhColor: '#92400e', greetingKm: 'สาธุโยม แต่ว่าลมแรงขนาดนี้ก็อย่าลืมทำบุญและเช็กดวงด้วยใจสงบนะ', favoriteCategory: 'amulet', isMonk: true },
  { id: 'npc_ancient_guardian', nameTh: 'ขุนศึกปักษ์ใต้ (ผู้พิทักษ์ผา)', titleTh: 'นักรบโบราณทะเลใต้', zone: 'mountain', x: 18, z: -21, outfitColor: '#b91c1c', sinhColor: '#1e293b', greetingKm: 'แต่ว่าเจ้าใจถึงพอจะขึ้นมายอดผาเชียวรึ! มาลองประลองดาบไม้กับข้าแล!', favoriteCategory: 'amulet', questId: 'q_mountain_warrior', miniGameTrigger: 'warrior_duel' },

  // Old Town / Sino-Portuguese NPCs
  { id: 'npc_guild_master', nameTh: 'โกฮง (เถ้าแก่ชิโนโปรตุกีส)', titleTh: 'ประธานสมาคมเมืองเก่าใต้', zone: 'oldtown', x: -6, z: -2, outfitColor: '#78350f', sinhColor: '#1e293b', greetingKm: 'ว่าไงพวกมึง! แต่ว่าตึกชิโนเมืองนี้มีทั้งตู้เซฟเก่า ห้างหรูชายเล และสถานี MRT ใต้ดิน!', favoriteCategory: 'gift', questId: 'q_oldtown_safe', miniGameTrigger: 'crack_safe' },
  { id: 'npc_oldtown_recruiter', nameTh: 'เจ๊นก (จัดหางานเมืองใต้)', titleTh: 'ศูนย์จัดหางานฝั่งอ่าวไทย', zone: 'oldtown', x: 6, z: -2, outfitColor: '#7c3aed', sinhColor: '#1e293b', greetingKm: 'แต่ว่าอยากหางานใหม่ฝั่งอ่าวไทยใช่ไหม มาคุยกับเจ๊ได้เลย เงินดีจัด!', favoriteCategory: 'gift', isRecruiter: true },
  { id: 'npc_radio_artisan', nameTh: 'ช่างเอ๋ (ซ่อมวิทยุเรือประมง)', titleTh: 'ช่างเทคนิคประจำหอนาฬิกา', zone: 'oldtown', x: 10, z: 6, outfitColor: '#0369a1', sinhColor: '#334155', greetingKm: 'แต่ว่าคลื่นวิทยุทะเลมันซ่าเหลือเกิน มาช่วยช่างจูนหน่อยนะน้องเหอ!', favoriteCategory: 'tool', questId: 'q_oldtown_radio', miniGameTrigger: 'repair_radio' },

  // Night Market Singer & MC
  { id: 'npc_night_mc', nameTh: 'พี่เบิ้ม (พิธีกรงานบุญปักษ์ใต้)', titleTh: 'โฆษกเวทีโนรา-ดนตรีสด', zone: 'night_market', x: -3, z: 5, outfitColor: '#be185d', sinhColor: '#4c1d95', greetingKm: 'ว่าไงพวกมึง! แต่ว่าคืนนี้เพลงใต้มันส์โคตร มาฟังสดหรือขึ้นเวทีได้เลย!', favoriteCategory: 'food', miniGameTrigger: 'rhythm_salo_sueng' },
  { id: 'npc_night_singer', nameTh: 'น้องทราย (นักร้องแดนใต้)', titleTh: 'นักร้องประจำงานบุญปักษ์ใต้', zone: 'night_market', x: 0, z: -13.7, outfitColor: '#db2777', sinhColor: '#fbbf24', greetingKm: 'แต่ว่าเสียงดีขนาดนี้ สนใจขึ้นมาร้องเพลงแหลงใต้รับค่าตัวหน้าเวทีไหมล่ะ!', favoriteCategory: 'food', miniGameTrigger: 'singer_audition' },

  // Homestay / Rubber Plantation & Fruit Orchard NPCs
  { id: 'npc_homestay_manager', nameTh: 'ลุงดำ (เจ้าของสวนยางและทุเรียน)', titleTh: 'ผู้ดูแลบ้านชาวสวนฝั่งอ่าวไทย', zone: 'homestay', x: -4, z: 4, outfitColor: '#047857', sinhColor: '#713f12', greetingKm: 'ว่าไงพวกมึง! แต่ว่าปีนี้ทุเรียนกับมังคุดดกจัด ของแขกหายไป 3 ชิ้นแถวสวนยาง ช่วยลุงหาหน่อยนะ!', favoriteCategory: 'gift', questId: 'q_homestay_lost_items' },
  { id: 'npc_homestay_barista', nameTh: 'พี่ต้น (คาเฟ่โกปี้ชาวสวน)', titleTh: 'บาริสต้าโกปี้ใต้', zone: 'homestay', x: -11.4, z: 7.8, outfitColor: '#78350f', sinhColor: '#064e3b', greetingKm: 'แต่ว่ากาแฟโกปี้ร้อนๆ จิบคู่ขนมใต้ตอนฝนตกนี่หรอยแรงนิ!', favoriteCategory: 'gift', miniGameTrigger: 'rhythm_salo_sueng' },
  { id: 'npc_homestay_guest', nameTh: 'คุณนิภา (นักท่องเที่ยวฝั่งอ่าวไทย)', titleTh: 'แขกพักสวนผลไม้', zone: 'homestay', x: 10.5, z: -11.5, outfitColor: '#e11d48', sinhColor: '#1e3a8a', greetingKm: 'แต่ว่าลมฝนพัดเย็นสบายมากค่ะ แช่น้ำร้อนแล้วนั่งชิมมังคุดฟินสุดๆ!', favoriteCategory: 'food' },
  { id: 'npc_homestay_guest2', nameTh: 'คุณบอมบ์ (สายโกปี้และทุเรียน)', titleTh: 'แขกบ้านชาวสวน', zone: 'homestay', x: -6.5, z: 9.5, outfitColor: '#0284c7', sinhColor: '#334155', greetingKm: 'แต่ว่าสวนยางที่นี่ร่มรื่นมากครับ นั่งจิบโกปี้ตอนฝนแปดแดดสี่คือที่สุด!', favoriteCategory: 'food' },

  // Convenience Store Cashier (Village)
  { id: 'npc_conv_cashier', nameTh: 'น้องเมย์ (มินิมาร์ทชาวเล ๒๔ ชม.)', titleTh: 'พนักงานมินิมาร์ทอันดามัน', zone: 'village', x: -16.8, z: 22.8, outfitColor: '#059669', sinhColor: '#f8fafc', greetingKm: 'แต่ว่าฝนจะตกแดดจะออกร้านก็เปิด 24 ชม. นะจ๊ะ ขนม น้ำเย็น เสื้อกันฝนครบ!', favoriteCategory: 'food', stallId: 'vl_convenience' },

  // Bike & Boat Rental Shop Clerk
  { id: 'npc_bike_clerk', nameTh: 'ลุงสมพงษ์ (ท่าเช่าเรือหางยาว & จักรยาน)', titleTh: 'เจ้าของท่าเรืออันดามัน', zone: 'village', x: -10.5, z: 8.5, outfitColor: '#0e7490', sinhColor: '#1e293b', greetingKm: 'แต่ว่าอย่าเดินลงน้ำเปล่านะน้องเหอ เดี๋ยวเปียกหมด! เช่าเรือหางยาวหรือจักรยานที่นี่ได้ตลอดเลย!', favoriteCategory: 'gift' },

  // Luxury Mall Salespeople (Oldtown Grand Plaza)
  { id: 'npc_mall_alice', nameTh: 'มาดามอลิซ (แฟชั่นพลาซ่าเมืองใต้)', titleTh: 'บูติกเสื้อผ้าชายเล', zone: 'oldtown', x: -11.5, z: -29.5, outfitColor: '#be185d', sinhColor: '#1e1b4b', greetingKm: 'แต่ว่ากางเกงเล ผ้าขาวม้า และช้างดาวคอลเล็กชันใหม่เข้ามาแล้วนะจ๊ะ สวยแทร่!', favoriteCategory: 'textile', stallId: 'ot_mall_fashion' },
  { id: 'npc_mall_chef', nameTh: 'เชฟภัทร (ภัตตาคารอาหารใต้)', titleTh: 'เชฟใหญ่ประจำห้าง', zone: 'oldtown', x: 0, z: -32.0, outfitColor: '#f8fafc', sinhColor: '#78350f', greetingKm: 'แต่ว่าแกงไตปลา คั่วกลิ้ง และสะตอผัดกะปิกุ้งร้านเราหรอยแรงนิ เชิญชิมได้เลยครับ!', favoriteCategory: 'food', stallId: 'ot_mall_restaurant' },
  { id: 'npc_mall_pakin', nameTh: 'คุณภาคิน (ของฝากปักษ์ใต้พรีเมียม)', titleTh: 'โซนไลฟ์สไตล์ชายเล', zone: 'oldtown', x: 11.5, z: -29.5, outfitColor: '#4c1d95', sinhColor: '#0f172a', greetingKm: 'แต่ว่าของฝากแดนใต้แท้ๆ ต้องอันนี้แหละของแทร่ ห่อสวยพร้อมส่งทั่วประเทศ!', favoriteCategory: 'gift', stallId: 'ot_mall_lifestyle' },

  // Mangrove & Coral Island Keeper
  { id: 'npc_garden_keeper', nameTh: 'ป้าบัวแก้ว (ผู้ดูแลป่าโกงกาง)', titleTh: 'นักอนุรักษ์ป่าชายเลนอันดามัน', zone: 'flower_garden', x: 6.5, z: 4.5, outfitColor: '#0d9488', sinhColor: '#065f46', greetingKm: 'แต่ว่าป่าโกงกางตรงนี้เป็นที่อนุบาลปลาทะเลนะน้องเหอ เดินบนสะพานไม้ถ่ายรูปสวยแรงนิ!', favoriteCategory: 'herb' },
];

export const QUESTS: QuestDef[] = [
  {
    id: 'q_waterfall_offerings',
    titleTh: 'ไหว้ศาลผูกผ้าเจ็ดสี & ชมปลาริมน้ำตกผาหลวง',
    descriptionTh: 'เดินชมธรรมชาติขึ้นบันไดหินน้ำตก ๓ ชั้น แวะจุดธูปเทียนและพวงมาลัยขอพรที่ศาลผูกผ้าเจ็ดสีอันสงบร่มเย็น',
    zone: 'waterfall',
    rewardBaht: 450,
    rewardItemId: 'amulet_incense_sacred',
    trophyId: 'trophy_waterfall_spirit',
    loreEntryId: 'lore_waterfall_spirit',
    stepsTh: ['เดินขึ้นบันไดหินน้ำตกชมฝูงปลาแหวกว่าย', 'จุดธูปเทียนขอพรที่ศาลผูกผ้าเจ็ดสี', 'รายงานพี่ภูผาเจ้าหน้าที่ป่าไม้'],
    requiredHeldVisual: 'incense',
    requiredActivities: ['shrine_waterfall'],
  },
  {
    id: 'q_waterfall_lost',
    titleTh: 'ตามหา "กล้องฟิล์มโบราณสายซิ่นสีแดงทอง" ให้ไหมฟ้า',
    descriptionTh: 'ช่วยนักเดินทางไหมฟ้าตามหา "กล้องฟิล์มโบราณสายซิ่นสีแดงทอง" ที่ตกอยู่บริเวณทางแยกโขดหินริมน้ำตก แล้วนำมาคืนก่อนค่ำ',
    zone: 'waterfall',
    rewardBaht: 460,
    rewardItemId: 'postcard_uncle_doi',
    loreEntryId: 'lore_waterfall_rainbow',
    stepsTh: ['เดินตามทางเดินขึ้นเขาไปยังทางแยกโขดหินริมน้ำตก', 'เก็บ "กล้องฟิล์มโบราณสายซิ่นสีแดงทอง" ที่ส่องแสงวิบวับ', 'นำกล้องมาส่งมอบคืนให้ไหมฟ้า'],
    requiredItems: ['quest_lost_camera'],
  },
  {
    id: 'q_mountain_herbs',
    titleTh: 'เข้าถ้ำผาคำเก็บสมุนไพร (คุยชาวบ้านแล้วเก็บรอบเดียว)',
    descriptionTh: 'คุยกับ "พี่คำปัน" ชาวดอยนำทางก่อน จากนั้นเดินเข้า "ถ้ำผาคำ" เพื่อเก็บ "บัวหิมะถ้ำผาคำ" ในรอบเดียวจบ!',
    zone: 'mountain',
    rewardBaht: 540,
    rewardItemId: 'herb_cave_lotus',
    loreEntryId: 'lore_mountain_cave',
    stepsTh: ['พูดคุยกับพี่คำปัน (ชาวดอยนำทาง) เพื่อเปิดทางถ้ำ', 'เดินเข้าไปในถ้ำผาคำเก็บ "บัวหิมะถ้ำผาคำ" ในครั้งเดียว', 'นำกลับมามอบให้พี่คำปัน'],
    requiredItems: ['herb_cave_lotus'],
    requiredActivities: ['cave_herb_unlocked'],
  },
  {
    id: 'q_mountain_laplae',
    titleTh: 'ความลับของเมืองลับแล (ห้ามพูดโกหก)',
    descriptionTh: 'ตอบคำถามแห่งสัจจะต่อหน้าพ่อหมอเล่าซางเพื่อเปิดเผยตำนานเมืองลับแล',
    zone: 'mountain',
    rewardBaht: 480,
    rewardItemId: 'herb_euang_phung',
    loreEntryId: 'lore_mountain_laplae',
    stepsTh: ['พูดคุยกับพ่อหมอเล่าซางด้วยความซื่อสัตย์', 'ตอบความจริงและส่งภารกิจ'],
    requiredActivities: ['laplae_truth'],
  },
  {
    id: 'q_mountain_warrior',
    titleTh: 'ประลองดาบนักรบโบราณ ณ วัดยอดดอย',
    descriptionTh: 'ดวลดาบประลองฝีมือกับขุนศึกคำรณ นักรบโบราณชุดเหนือแท้ในลานวัดยอดดอย',
    zone: 'mountain',
    rewardBaht: 680,
    rewardItemId: 'amulet_spirit_sword',
    trophyId: 'trophy_mountain_warrior',
    loreEntryId: 'lore_mountain_warrior',
    stepsTh: ['ขึ้นไปยังลานวัดยอดดอยเหนือทะเลหมอก', 'กดประลองดาบกับนักรบโบราณชุดเหนือแท้', 'รับดาบสลี๋กัญไชยและโล่เกียรติยศ'],
    requiredActivities: ['minigame_warrior_duel'],
  },
  {
    id: 'q_village_khantoke',
    titleTh: 'ตำน้ำพริกด้วยครกสากและเสิร์ฟขันโตกให้อุ้ยคำ',
    descriptionTh: 'เลือกวัตถุดิบใส่ครกแล้วลงมือโขลกตำน้ำพริกให้ละเอียด จากนั้นจัดขันโตกไปส่งอุ้ยคำ',
    zone: 'village',
    rewardBaht: 420,
    rewardItemId: 'food_khantoke_royal',
    trophyId: 'trophy_master_chef',
    loreEntryId: 'lore_village_khantoke',
    stepsTh: ['โขลกตำน้ำพริกหนุ่มด้วยครกหินหรือจัดขันโตก', 'นำสำรับมาส่งให้อุ้ยคำ'],
    requiredActivities: ['minigame_arrange_khantoke|minigame_cook_nam_prik'],
  },
  {
    id: 'q_village_weaving',
    titleTh: 'ทอผ้าซิ่นที่บ้านทอผ้าชุมชน',
    descriptionTh: 'เดินเข้าไปในบ้านทอผ้าชุมชน ช่วยป้าน้อยเลือกสีธรรมชาติและทอผ้าซิ่นตีนจกบนกี่ทอผ้า',
    zone: 'village',
    rewardBaht: 440,
    rewardItemId: 'textile_tin_jok',
    trophyId: 'trophy_weaver_queen',
    loreEntryId: 'lore_village_weaving',
    stepsTh: ['เข้าไปในบ้านทอผ้าชุมชน', 'เล่นมินิเกมทอผ้าล้านนากับป้าน้อย'],
    requiredActivities: ['minigame_weave_lanna'],
  },
  {
    id: 'q_village_laab',
    titleTh: 'ซุ้มสอยดาวงานวัดประจำหมู่บ้าน',
    descriptionTh: 'ร่วมสนุกที่ซุ้มสอยดาวหน้าวัดเวียงเหนือกับน้องดาวเพื่อรับตุ๊กตาและรางวัลงานวัด',
    zone: 'village',
    rewardBaht: 360,
    rewardItemId: 'trophy_temple_fair_bear',
    loreEntryId: 'lore_village_templefair',
    stepsTh: ['ไปที่ซุ้มสอยดาวงานวัด', 'พูดคุยกับน้องดาวและร่วมเล่นสอยดาว'],
    requiredActivities: ['minigame_temple_fair'],
  },
  {
    id: 'q_oldtown_safe',
    titleTh: 'ปริศนาตู้เซฟร้านค้าเก่า & เสาเอกเมืองเก่า',
    descriptionTh: 'ถอดรหัสตู้เซฟโบราณของตึกแถวเก่าเพื่อค้นพบเครื่องรางเสาเอกล้านนา',
    zone: 'oldtown',
    rewardBaht: 580,
    rewardItemId: 'amulet_pillar_charm',
    trophyId: 'trophy_oldtown_detective',
    loreEntryId: 'lore_oldtown_charm',
    stepsTh: ['ไขรหัสตู้เซฟโบราณกับท่านขุนกานต์', 'ค้นพบเครื่องรางเสาเอก'],
    requiredActivities: ['minigame_crack_safe'],
  },
  {
    id: 'q_oldtown_radio',
    titleTh: 'กู้คืนระบบวิทยุชุมชนตึกแถวเก่า',
    descriptionTh: 'จูนความถี่วิทยุโบราณเพื่อกระจายเสียงเพลงล้านนาทั่วเมืองเก่าและห้างเวียงเหนือพลาซ่า',
    zone: 'oldtown',
    rewardBaht: 460,
    rewardItemId: 'gift_coffee_beans',
    loreEntryId: 'lore_oldtown_radio',
    stepsTh: ['ช่วยช่างต้อมจูนคลื่นวิทยุชุมชน'],
    requiredActivities: ['minigame_repair_radio'],
  },
  {
    id: 'q_homestay_lost_items',
    titleTh: 'เควสช่วยหาของหายในโฮมสเตย์สวนดอกไม้ (3 ชิ้น)',
    descriptionTh: 'อ้ายหนานแก้วแจ้งว่ามีของที่ระลึกของแขกหล่นหาย 3 ชิ้นบนลานแห้งรอบสวนดอกไม้โฮมสเตย์ ออกตามหาตามคำใบ้และนำมาคืนให้ครบ!',
    zone: 'homestay',
    rewardBaht: 520,
    rewardItemId: 'gift_coffee_beans',
    loreEntryId: 'lore_homestay_valley',
    stepsTh: ['ตามหา "ผ้าพันคอไหม" ข้างแปลงลาเวนเดอร์โฮมสเตย์', 'ตามหา "เข็มกลัดดอกเอื้อง" ข้างลานร้านเช่าจักรยาน', 'ตามหา "สมุดบันทึกการเดินทาง" ข้างศาลาสระบัว/สวนดอกไม้บนดินแห้ง', 'รายงานอ้ายหนานแก้วเพื่อรับรางวัล'],
    requiredActivities: ['homestay_lost_all'],
  },
  {
    id: 'q_mountain_mystery_stamps',
    titleTh: 'ภารกิจตามหาตราประทับลึกลับแห่งขุนเขา',
    descriptionTh: 'สำรวจเส้นทางคดเคี้ยวบนดอยศักดิ์สิทธิ์เพื่อไขปริศนาและเก็บตราประทับหินโบราณครบทั้ง 3 จุดบนภูเขา',
    zone: 'mountain',
    rewardBaht: 750,
    rewardItemId: 'amulet_spirit_sword',
    trophyId: 'trophy_mountain_warrior',
    loreEntryId: 'lore_mountain_laplae',
    stepsTh: ['ค้นหาตราประทับที่ 1: เสาหินสายหมอกช่วงต้นทางขึ้นดอย', 'ค้นหาตราประทับที่ 2: ลานแท่นบูชาโค้งกลางเขา', 'ค้นหาตราประทับที่ 3: จุดชมวิวยอดดอยเหนือเมฆ'],
    requiredActivities: ['mystery_mountain_all'],
  },
  // Seasonal Quests
  {
    id: 'q_season_songkran',
    titleTh: 'ปีใหม่เมือง (รดน้ำดำหัวอุ้ยคำ)',
    descriptionTh: 'นำพวงมาลัยดอกมะลิและน้ำขมิ้นส้มป่อยไปรดน้ำดำหัวอุ้ยคำผู้เฒ่าประจำหมู่บ้าน',
    zone: 'seasonal',
    season: 'summer',
    rewardBaht: 600,
    rewardItemId: 'amulet_malai',
    loreEntryId: 'lore_season_songkran',
    stepsTh: ['เตรียมพวงมาลัยวันพระ', 'รดน้ำดำหัวผู้เฒ่าในหมู่บ้าน'],
    requiredItems: ['amulet_malai'],
    requiredActivities: ['temple_prayer'],
  },
  {
    id: 'q_season_poiluang',
    titleTh: 'งานปอยหลวง (แห่ต้นเงินเข้าวัด)',
    descriptionTh: 'เตรียมต้นเงินและตุงสามหางร่วมขบวนแห่ปอยหลวงเข้าวัดประจำหมู่บ้าน',
    zone: 'seasonal',
    season: 'summer',
    rewardBaht: 650,
    rewardItemId: 'amulet_money_tree',
    loreEntryId: 'lore_season_poiluang',
    stepsTh: ['ถือต้นเงินงานปอยหลวง', 'นำไปถวายที่ลานวัด'],
    requiredItems: ['amulet_money_tree'],
    requiredActivities: ['temple_prayer'],
  },
  {
    id: 'q_season_inthakhin',
    titleTh: 'บูชาเสาอินทขิล (หน้าฝน)',
    descriptionTh: 'จัดดอกไม้ธูปเทียนบูชาเสาหลักเมืองในตึกแถวเก่าเพื่อความเป็นสิริมงคลยามฝนพรำ',
    zone: 'seasonal',
    season: 'rainy',
    rewardBaht: 700,
    rewardItemId: 'amulet_incense_sacred',
    loreEntryId: 'lore_season_inthakhin',
    stepsTh: ['ถือชุดธูปเทียนบูชา', 'ถ่ายภาพเช็กอินและสักการะเมืองเก่า'],
    requiredItems: ['amulet_incense_sacred'],
    requiredActivities: ['photo_spot'],
  },
  {
    id: 'q_season_yipeng',
    titleTh: 'ยี่เป็งและตั้งธรรมหลวง (หน้าหนาว)',
    descriptionTh: 'จุดโคมยี่เป็งลอยขึ้นสู่ท้องฟ้าเหนือทะเลหมอกและฟังเทศน์ตั้งธรรมหลวง',
    zone: 'seasonal',
    season: 'winter',
    rewardBaht: 800,
    rewardItemId: 'amulet_yipeng_lantern',
    trophyId: 'trophy_yipeng_crown',
    loreEntryId: 'lore_season_yipeng',
    stepsTh: ['บรรเลงดนตรีสะล้อ-ซึงในเทศกาล', 'ถือโคมยี่เป็งทองคำร่วมงานขอพร'],
    requiredItems: ['amulet_yipeng_lantern'],
    requiredActivities: ['minigame_rhythm_salo_sueng'],
  },
];

export const LORE_ENTRIES: LoreEntry[] = [
  { id: 'lore_waterfall_spirit', titleTh: 'ตำนานศาลผูกผ้าสีและปลาหลากสีผาหลวง', storyTh: 'ชาวเหนือเชื่อว่าป่าต้นน้ำมีเจ้าป่าเจ้าเขาดูแล การผูกผ้าเจ็ดสีและจุดธูปขอพรช่วยอำนวยความสงบร่มเย็นให้แก่นักเดินทางที่มาชมน้ำตก ๓ ชั้นและฝูงปลาหลากสี', zone: 'waterfall' },
  { id: 'lore_waterfall_rainbow', titleTh: 'รุ้งกินน้ำกลางละอองหมอก', storyTh: 'เมื่อแสงแดดยามบ่ายส่องกระทบละอองน้ำตกผาหลวง จะเกิดสายรุ้งพาดผ่านหุบเขา เป็นสัญญาณแห่งโชคลาภของผู้มีจิตใจบริสุทธิ์', zone: 'waterfall' },
  { id: 'lore_mountain_cave', titleTh: 'บัวหิมะแห่งถ้ำผาคำ', storyTh: 'สมุนไพรวิเศษที่เบ่งบานเฉพาะในถ้ำชื้นบนดอยสูง เชื่อกันว่าหมอยาโบราณใช้ปรุงเป็นยาอายุวัฒนะรักษาโรคภัย', zone: 'mountain' },
  { id: 'lore_mountain_laplae', titleTh: 'สัจจะแห่งเมืองลับแล', storyTh: 'เมืองลับแลซ่อนตัวอยู่หลังม่านหมอก ผู้ที่เข้าไปได้ต้องรักษาความสัตย์จริง ห้ามพูดปดแม้แต่คำเดียวจึงจะพบทางกลับบ้าน', zone: 'mountain' },
  { id: 'lore_mountain_warrior', titleTh: 'ดาบสลี๋กัญไชยและนักรบโบราณ', storyTh: 'อาวุธมงคลคู่บารมีเจ้าเมืองล้านนาโบราณ จะปรากฏแก่ผู้ที่มีจิตใจกล้าหาญและฝีมือเชิงดาบอันเป็นเลิศ', zone: 'mountain' },
  { id: 'lore_village_khantoke', titleTh: 'วิถีขันโตกแห่งเวียงเหนือ', storyTh: 'การล้อมวงกินขันโตกบนเรือนไม้สัก ๒ ชั้นสะท้อนความอบอุ่น ความกตัญญู และการแบ่งปันอาหารเหนือระหว่างครอบครัวและแขกผู้มาเยือน', zone: 'village' },
  { id: 'lore_village_weaving', titleTh: 'ลายตีนจกบ้านทอผ้าชุมชน', storyTh: 'ลวดลายบนผ้าซิ่นตีนจกแต่ละแถวในบ้านทอผ้าชุมชนล้วนบอกเล่าเรื่องราวของสายน้ำ ดอกไม้ และคติความเชื่อที่สืบทอดจากแม่สู่ลูก', zone: 'village' },
  { id: 'lore_village_templefair', titleTh: 'เสน่ห์ซุ้มสอยดาวงานวัด', storyTh: 'เสียงกลองสะบัดชัย แสงไฟงานวัด ซุ้มสอยดาว และรอยยิ้มของผู้คนคือหัวใจของชุมชนเวียงเหนือ', zone: 'village' },
  { id: 'lore_oldtown_charm', titleTh: 'ปริศนาเสาเอกตึกแถวเก่า', storyTh: 'บ้านเรือนโบราณมักฝังเครื่องรางมงคลไว้ใต้เสาเอกเพื่อคุ้มครองผู้อยู่อาศัยและรักษาความเจริญรุ่งเรืองให้คนรุ่นหลัง', zone: 'oldtown' },
  { id: 'lore_oldtown_radio', titleTh: 'เสียงวิทยุชุมชนยามเช้า', storyTh: 'คลื่นวิทยุท้องถิ่นเคยเป็นสื่อกลางบอกข่าวคราวชาวบ้าน แจ้งเตือนพายุฝน และเปิดเพลงสะล้อซึงกล่อมเมือง', zone: 'oldtown' },
  { id: 'lore_homestay_valley', titleTh: 'สายน้ำพุร้อนและไร่ชาหุบเขา', storyTh: 'บ่อน้ำพุร้อนธรรมชาติกลางหุบเขามอบความอบอุ่นในฤดูหนาว คู่กับกลิ่นหอมของชาอู่หลงและกาแฟอาราบิก้าคั่วสด', zone: 'homestay' },
  { id: 'lore_season_songkran', titleTh: 'ป๋าเวณีปี๋ใหม่เมือง', storyTh: 'เทศกาลสงกรานต์ล้านนาเน้นการขนทรายเข้าวัด ตัดตุงปักเจดีย์ทราย และรดน้ำดำหัวขอพรผู้ใหญ่ด้วยน้ำขมิ้นส้มป่อย', zone: 'seasonal' },
  { id: 'lore_season_poiluang', titleTh: 'งานบุญปอยหลวงแห่ต้นเงิน', storyTh: 'งานฉลองศาสนสถานครั้งใหญ่ที่ชาวบ้านร่วมแรงร่วมใจแห่พุ่มต้นเงินและตุงสามหางเข้าวัดอย่างครึกครื้น', zone: 'seasonal' },
  { id: 'lore_season_inthakhin', titleTh: 'ประเพณีบูชาเสาอินทขิล', storyTh: 'พิธีสักการะเสาหลักเมืองก่อนฤดูฝน เพื่อขอให้ฝนตกต้องตามฤดูกาล พืชผลอุดมสมบูรณ์ และบ้านเมืองร่มเย็น', zone: 'seasonal' },
  { id: 'lore_season_yipeng', titleTh: 'ยี่เป็งและเทศน์ตั้งธรรมหลวง', storyTh: 'ค่ำคืนเพ็ญเดือนยี่ที่ท้องฟ้าสว่างไสวด้วยโคมลอยนับพันดวง พร้อมเสียงสวดมนต์ตั้งธรรมหลวงอันสงบเย็น', zone: 'seasonal' },
];

// Southern Coastal BTS (Elevated • Andaman) & MRT (Underground • Gulf of Thailand) Transit Network
export const TRAIN_STATIONS: Record<ZoneId, TrainStationDef> = {
  village: {
    zoneId: 'village',
    stationNameTh: 'สถานี BTS อันดามัน (ลอยฟ้า)',
    shortNameTh: 'BTS อันดามัน',
    platformX: 0,
    platformZ: 31,
    trackAxis: 'x',
    trackOffset: 35.5,
    rotY: Math.PI,
    lineColorHex: '#0284c7',
    fareBaht: 0,
    descriptionTh: 'รถไฟฟ้า BTS ลอยฟ้าสายอันดามัน เชื่อมชุมชนชาวเล ลานธรรมะงานบุญ ท่าเรือ และฝั่งอ่าวไทย',
  },
  oldtown: {
    zoneId: 'oldtown',
    stationNameTh: 'สถานี MRT ชิโนใต้ (ใต้ดิน)',
    shortNameTh: 'MRT ชิโนใต้',
    platformX: 0,
    platformZ: 31,
    trackAxis: 'x',
    trackOffset: 35.5,
    rotY: Math.PI,
    lineColorHex: '#0f766e',
    fareBaht: 15,
    descriptionTh: 'รถไฟใต้ดิน MRT สายอ่าวไทย ย่านชิโนโปรตุกีส หอดูดาว และห้างพลาซ่าเมืองใต้',
  },
  homestay: {
    zoneId: 'homestay',
    stationNameTh: 'สถานี MRT สวนยางอ่าวไทย (ใต้ดิน)',
    shortNameTh: 'MRT สวนยาง',
    platformX: 0,
    platformZ: 29,
    trackAxis: 'x',
    trackOffset: 33.5,
    rotY: Math.PI,
    lineColorHex: '#0f766e',
    fareBaht: 20,
    descriptionTh: 'ทางออก MRT สู่สวนยางพารา สวนทุเรียน มังคุด และคาเฟ่โกปี้ฝั่งอ่าวไทย',
  },
  morning_market: {
    zoneId: 'morning_market',
    stationNameTh: 'สถานี MRT ตลาดเช้าชายเล (ใต้ดิน)',
    shortNameTh: 'MRT ตลาดเช้า',
    platformX: 0,
    platformZ: 30,
    trackAxis: 'x',
    trackOffset: 34.5,
    rotY: Math.PI,
    lineColorHex: '#0f766e',
    fareBaht: 15,
    descriptionTh: 'จุดจอดฝั่งอ่าวไทยใกล้ตลาดเช้าติ่มซำ-โกปี้ (04:00–08:30 น.)',
  },
  night_market: {
    zoneId: 'night_market',
    stationNameTh: 'สถานี MRT งานบุญปักษ์ใต้ (ใต้ดิน)',
    shortNameTh: 'MRT งานบุญใต้',
    platformX: 0,
    platformZ: 31,
    trackAxis: 'x',
    trackOffset: 35.5,
    rotY: Math.PI,
    lineColorHex: '#0f766e',
    fareBaht: 20,
    descriptionTh: 'จุดจอดฝั่งอ่าวไทยสู่ตลาดนัดคนเดิน เวทีโนรา ชิงช้าสวรรค์ และซุ้มสอยดาว',
  },
  mountain: {
    zoneId: 'mountain',
    stationNameTh: 'สถานี BTS เขาตะปู (ลอยฟ้า)',
    shortNameTh: 'BTS เขาตะปู',
    platformX: 6,
    platformZ: 30,
    trackAxis: 'x',
    trackOffset: 34.5,
    rotY: Math.PI,
    lineColorHex: '#0284c7',
    fareBaht: 30,
    descriptionTh: 'จุดจอดลอยฟ้าวิวผาหินปูนและวัดยอดเขาอันดามัน (ปิดเมื่อพายุฝน)',
  },
  waterfall: {
    zoneId: 'waterfall',
    stationNameTh: 'สถานี BTS ถ้ำมรกต (ลอยฟ้า)',
    shortNameTh: 'BTS ถ้ำมรกต',
    platformX: 11.5,
    platformZ: 28,
    trackAxis: 'x',
    trackOffset: 32.5,
    rotY: Math.PI,
    lineColorHex: '#0284c7',
    fareBaht: 25,
    descriptionTh: 'จุดจอดทางเข้าเวิ้งหินปูนและทะเลน้ำใสสีมรกต (ปิดเมื่อพายุฝน)',
  },
  flower_garden: {
    zoneId: 'flower_garden',
    stationNameTh: 'สถานี BTS ป่าโกงกาง (ลอยฟ้า)',
    shortNameTh: 'BTS โกงกาง',
    platformX: 0,
    platformZ: 30,
    trackAxis: 'x',
    trackOffset: 34.5,
    rotY: Math.PI,
    lineColorHex: '#0284c7',
    fareBaht: 20,
    descriptionTh: 'จุดจอดฝั่งอันดามันเหนือแนวป่าโกงกางและเกาะปะการัง',
  },
};

export const MAIN_TRAIN_HUBS: Array<{
  hubId: 'hub_oldtown' | 'hub_riverside' | 'hub_mistpeak';
  stationNameTh: string;
  subtitleTh: string;
  accentHex: string;
  primaryZone: ZoneId;
  servedZones: ZoneId[];
}> = [
  {
    hubId: 'hub_oldtown',
    stationNameTh: 'สาย BTS ลอยฟ้า (ฝั่งอันดามัน)',
    subtitleTh: 'ชุมชนชาวเล • ลานธรรมะ • ป่าโกงกาง • เวิ้งหินปูน • เขาตะปู',
    accentHex: '#0284c7',
    primaryZone: 'village',
    servedZones: ['village', 'flower_garden', 'waterfall', 'mountain'],
  },
  {
    hubId: 'hub_riverside',
    stationNameTh: 'สาย MRT ใต้ดิน (ฝั่งอ่าวไทย)',
    subtitleTh: 'ตลาดเช้าโกปี้ • งานบุญปักษ์ใต้ • ชิโนโปรตุกีส • สวนยาง-ทุเรียน',
    accentHex: '#0f766e',
    primaryZone: 'homestay',
    servedZones: ['homestay', 'morning_market', 'night_market', 'oldtown'],
  },
  {
    hubId: 'hub_mistpeak',
    stationNameTh: 'ชุมทางเชื่อมอันดามัน ↔ อ่าวไทย',
    subtitleTh: 'จุดชมวิวเขาตะปู • เวิ้งถ้ำมรกต • สวนผลไม้ • ตลาดชายเล',
    accentHex: '#d97706',
    primaryZone: 'mountain',
    servedZones: ['mountain', 'waterfall'],
  },
];

export const TRAIN_ROUTE_ORDER: ZoneId[] = [
  'village',
  'homestay',
  'mountain',
];

export const CHECKIN_PRESETS: Array<{
  id: string;
  nameTh: string;
  taglineTh: string;
  badgeIcon: string;
  origin: OriginId;
  accentHex: string;
  careerId: string;
  wardrobe: WardrobeSelection;
}> = [
  {
    id: 'preset_photo_kid',
    nameTh: 'เด็กดอยสายถ่ายรูป',
    taglineTh: 'กล้องฟิล์มคู่ใจ ชอบทะเลหมอกกับแสงเช้าบนยอดดอย',
    badgeIcon: '📷',
    origin: 'usa',
    accentHex: '#d97706',
    careerId: 'artist_silver',
    wardrobe: {
      hairStyleId: 'hair_wolf_cut',
      hairColor: '#2d1e14',
      topId: 'top_hoodie_doi',
      topColor: '#d97706',
      bottomId: 'bottom_cargo_trek',
      bottomColor: '#4b5320',
      shoesAccId: 'acc_glasses',
      shoesAccColor: '#1f2937',
      skinTone: '#f1c27d',
    },
  },
  {
    id: 'preset_cafe_city',
    nameTh: 'คนเมืองสายคาเฟ่',
    taglineTh: 'ชิลๆ ร้านกาแฟดริป เดินช็อปปิ้งย่านเมืองเก่า',
    badgeIcon: '☕',
    origin: 'singapore',
    accentHex: '#be185d',
    careerId: 'barista_doi',
    wardrobe: {
      hairStyleId: 'hair_messy_bun',
      hairColor: '#4a2b18',
      topId: 'top_sweater',
      topColor: '#be185d',
      bottomId: 'bottom_jeans',
      bottomColor: '#1d4ed8',
      shoesAccId: 'acc_scarf',
      shoesAccColor: '#be123c',
      skinTone: '#f7d5ba',
    },
  },
  {
    id: 'preset_adventure',
    nameTh: 'นักเดินทางสายลุย',
    taglineTh: 'พร้อมบุกน้ำตกผาหลวง ขึ้นดอยศักดิ์สิทธิ์ และล่าสมบัติ',
    badgeIcon: '🧭',
    origin: 'canada',
    accentHex: '#166534',
    careerId: 'herbal_doctor',
    wardrobe: {
      hairStyleId: 'hair_spiky_explorer',
      hairColor: '#1c1917',
      topId: 'top_hilltribe_vest',
      topColor: '#166534',
      bottomId: 'bottom_morhom_pants',
      bottomColor: '#1e3a5f',
      shoesAccId: 'acc_boots_silver',
      shoesAccColor: '#5c4033',
      skinTone: '#eec39a',
    },
  },
  {
    id: 'preset_riverside',
    nameTh: 'สายชิลริมน้ำ',
    taglineTh: 'ปั่นจักรยาน พายเรือชมสวนดอกไม้ และเดินกาดเช้า',
    badgeIcon: '🌿',
    origin: 'southern_thai',
    accentHex: '#0d9488',
    careerId: 'homestay_host',
    wardrobe: {
      hairStyleId: 'hair_bun_lanna',
      hairColor: '#241914',
      topId: 'top_morhom',
      topColor: '#0f766e',
      bottomId: 'bottom_sinh_indigo',
      bottomColor: '#2563eb',
      shoesAccId: 'acc_hat_straw',
      shoesAccColor: '#eab308',
      skinTone: '#f5d0b5',
    },
  },
];

export const DAILY_MOOD_PALETTES: Array<{
  id: string;
  nameTh: string;
  topColor: string;
  bottomColor: string;
  shoesAccColor: string;
  swatchHexes: [string, string, string];
}> = [
  { id: 'mood_lanna_gold', nameTh: 'ทองล้านนา', topColor: '#b83b3b', bottomColor: '#8b1e24', shoesAccColor: '#d97706', swatchHexes: ['#b83b3b', '#8b1e24', '#d97706'] },
  { id: 'mood_indigo_mist', nameTh: 'ครามทะเลหมอก', topColor: '#1e3a5f', bottomColor: '#2563eb', shoesAccColor: '#94a3b8', swatchHexes: ['#1e3a5f', '#2563eb', '#94a3b8'] },
  { id: 'mood_tea_garden', nameTh: 'เขียวไร่ชา', topColor: '#166534', bottomColor: '#4b5320', shoesAccColor: '#ca8a04', swatchHexes: ['#166534', '#4b5320', '#ca8a04'] },
  { id: 'mood_morning_coffee', nameTh: 'กาแฟยามเช้า', topColor: '#5c4033', bottomColor: '#a16207', shoesAccColor: '#f59e0b', swatchHexes: ['#5c4033', '#a16207', '#f59e0b'] },
  { id: 'mood_sakura_doi', nameTh: 'ชมพูภูพิงค์', topColor: '#be185d', bottomColor: '#334155', shoesAccColor: '#f472b6', swatchHexes: ['#be185d', '#334155', '#f472b6'] },
];

export const HISTORIC_BOOKS: Array<{
  id: string;
  titleTh: string;
  authorTh: string;
  colorHex: string;
  pagesTh: string[];
}> = [
  {
    id: 'book_lanna_origin',
    titleTh: 'ตำนานสร้างเวียงเหนือ',
    authorTh: 'พญาครูคำแสน',
    colorHex: '#92400e',
    pagesTh: [
      'กาลครั้งหนึ่งนานมาแล้ว ชาวล้านนาเลือกตั้งเวียงเหนืออยู่ระหว่างขุนเขาและสายน้ำปิง เพราะหมอกยามเช้าช่วยหล่อเลี้ยงต้นข้าวและไร่ชาตลอดปี',
      'จุดเด่นของเมืองคือเรือนไม้สักยกพื้น เสียงสะล้อซึงยามค่ำ และแสงโคมยี่เป็งที่เชื่อมโยงหัวใจของผู้คนเข้าไว้ด้วยกัน',
    ],
  },
  {
    id: 'book_observatory_stars',
    titleTh: 'คัมภีร์ดวงดาวและฤดูกาล',
    authorTh: 'นักดาราศาสตร์เมืองเก่า',
    colorHex: '#1e3a8a',
    pagesTh: [
      'เมื่อท้องฟ้าแจ่มใสในคืนจันทร์เพ็ญ หอดูดาวเวียงเหนือจะมองเห็นทางช้างเผือกพาดผ่านยอดดอยศักดิ์สิทธิ์อย่างชัดเจน',
      'ในแต่ละฤดูกาล — ฤดูร้อน ฤดูฝน และฤดูหนาว — ผู้มาเยือนหอดูดาวจะได้รับเครื่องรางสวมใส่ลับประจำฤดูที่หาซื้อที่ไหนไม่ได้',
    ],
  },
  {
    id: 'book_tea_art',
    titleTh: 'ศิลปะการชงชาอู่หลงดอย',
    authorTh: 'ปรมาจารย์โรงน้ำชา',
    colorHex: '#166534',
    pagesTh: [
      'ชาอู่หลงยอดดอยเก็บในยามเช้าตรู่ที่หยดน้ำค้างยังเกาะใบ เมื่อชงด้วยน้ำร้อนจัดและรินใส่ถ้วยดินเผา จะได้กลิ่นหอมดอกไม้อ่อนๆ',
      'แวะลองรินชาด้วยตัวเองที่โรงน้ำชาโบราณในเมืองเก่า เพื่อเติมพลังงานและความสงบในใจก่อนออกเดินทางต่อ',
    ],
  },
  {
    id: 'book_silver_craft',
    titleTh: 'ลายสลักเครื่องเงินล้านนา',
    authorTh: 'สล่าเงินบ้านวัวลาย',
    colorHex: '#475569',
    pagesTh: [
      'ช่างเงินล้านนาใช้ฆ้อนเล็กๆ ดุนลายดอกพิกุล ช้าง และเกลียวคลื่นบนแผ่นเงินบริสุทธิ์ทีละจังหวะด้วยความอดทน',
      'เครื่องเงินแต่ละชิ้นในร้านเมืองเก่าจึงเปรียบเสมือนงานศิลปะที่ส่งต่อพลังใจให้ผู้สวมใส่และเก็บรักษา',
    ],
  },
];

export const TEA_MENU_ITEMS: Array<{
  id: string;
  nameTh: string;
  price: number;
  energyRestore: number;
  colorHex: string;
  descTh: string;
}> = [
  { id: 'tea_oolong', nameTh: 'ชาอู่หลงก้านอ่อนดอยแม่สลอง', price: 45, energyRestore: 38, colorHex: '#b45309', descTh: 'หอมละมุน ชุ่มคอ ช่วยคลายหนาวและเติมพลัง' },
  { id: 'tea_jasmine', nameTh: 'ชามะลิยอดดอยอบควันเทียน', price: 40, energyRestore: 32, colorHex: '#d97706', descTh: 'กลิ่นมะลิอ่อนๆ สบายใจ เหมาะจิบยามบ่าย' },
  { id: 'tea_butterfly', nameTh: 'ชาอัญชันน้ำผึ้งมะนาว', price: 35, energyRestore: 28, colorHex: '#4338ca', descTh: 'สีครามสวยสดชื่น ช่วยเติมความกระปรี้กระเปร่า' },
  { id: 'tea_matcha_doi', nameTh: 'ชาเขียวคั่วดอยอินทนนท์', price: 50, energyRestore: 42, colorHex: '#15803d', descTh: 'เข้มข้นหอมกลิ่นใบชาคั่วเตาถ่าน' },
];

export const FILM_CAMERA_DISPLAYS: Array<{
  id: string;
  nameTh: string;
  itemId: string;
  price: number;
  filmNoteTh: string;
  bodyColor: string;
}> = [
  { id: 'cam_classic_35', nameTh: 'กล้องฟิล์ม 35mm โชวะคลาสสิก', itemId: 'postcard_uncle_doi', price: 140, filmNoteTh: 'โทนสีอุ่นญี่ปุ่น เหมาะถ่ายหน้าร้านกาแฟและตลาดเช้า', bodyColor: '#374151' },
  { id: 'cam_rangefinder', nameTh: 'เลนส์ฟิล์มเรนจ์ไฟน์เดอร์เงิน', itemId: 'gift_coffee_beans', price: 220, filmNoteTh: 'โฟกัสคมชัด ให้ฟีลวินเทจเมืองเก่า + ของฝากสุดหอม', bodyColor: '#94a3b8' },
  { id: 'cam_polaroid_pack', nameTh: 'ชุดฟิล์มอินสแตนท์ลายล้านนา', itemId: 'amulet_malai', price: 95, filmNoteTh: 'ถ่ายปั๊บได้รูปปั๊บ เก็บความทรงจำเวียงเหนือ', bodyColor: '#f59e0b' },
];

export const SILVER_SHOP_ITEMS: Array<{
  id: string;
  nameTh: string;
  itemId: string;
  price: number;
  craftNoteTh: string;
}> = [
  { id: 'slv_ring_pikul', nameTh: 'แหวนเงินลายดอกพิกุล', itemId: 'amulet_pillar_charm', price: 180, craftNoteTh: 'เงินบริสุทธิ์ดุนมือโดยสล่าเมืองเก่า เสริมสิริมงคล' },
  { id: 'slv_bangle_naga', nameTh: 'กำไลเงินเกลียวนาค', itemId: 'textile_tin_jok', price: 260, craftNoteTh: 'ลายเกลียวโบราณละเอียดประณีต' },
  { id: 'slv_hairpin', nameTh: 'ปิ่นปักผมเงินกาสะลอง', itemId: 'acc_boots_silver', price: 165, craftNoteTh: 'สวมใส่ได้จริง เข้ากับชุดผ้าซิ่นและชุดเที่ยว' },
  { id: 'slv_bell', nameTh: 'กระดิ่งลมเงินมงคล', itemId: 'amulet_yipeng_lantern', price: 120, craftNoteTh: 'แขวนหน้าบ้านให้เสียงใสยามลมพัด' },
];

export const ZONE_CLUSTERS: Array<{
  id: 'historic_city' | 'riverside_market' | 'mountain_waterfall';
  titleTh: string;
  subtitleTh: string;
  accentHex: string;
  zones: ZoneId[];
}> = [
  {
    id: 'historic_city',
    titleTh: '๑. ฝั่งอันดามัน — BTS ลอยฟ้า (Andaman Side)',
    subtitleTh: 'ทะเลน้ำเงินเข้ม หน้าผาหินปูน ป่าโกงกาง ลานธรรมะงานบุญ และท่าเรือหางยาว',
    accentHex: '#0284c7',
    zones: ['village', 'flower_garden', 'waterfall', 'mountain'],
  },
  {
    id: 'riverside_market',
    titleTh: '๒. ฝั่งอ่าวไทย — MRT ใต้ดิน (Gulf Side)',
    subtitleTh: 'ตลาดเช้าโกปี้ งานบุญปักษ์ใต้ ย่านชิโนโปรตุกีส และห้างหรูเมืองใต้',
    accentHex: '#0f766e',
    zones: ['morning_market', 'night_market', 'oldtown'],
  },
  {
    id: 'mountain_waterfall',
    titleTh: '๓. สวนยาง สวนผลไม้ & ชาวสวน (Orchard Hub)',
    subtitleTh: 'สวนยางพารา ทุเรียน มังคุด คาเฟ่โกปี้ และบ้านพักชาวสวนฝั่งอ่าวไทย',
    accentHex: '#16a34a',
    zones: ['homestay'],
  },
];

export const PASSPORT_LANDMARKS: Array<{
  id: string;
  labelTh: string;
  zone: ZoneId;
  hintTh: string;
  x: number;
  z: number;
  radius: number;
}> = [
  { id: 'temple', labelTh: 'ลานธรรมะธีมงานบุญอันดามัน', zone: 'village', hintTh: 'ถ่ายภาพหน้าพระพุทธรูปทองคำและซุ้มเซียมซี/เช็กดวง', x: 0, z: -26, radius: 18 },
  { id: 'floating_house', labelTh: 'ตลาดเช้าชายเลอ่าวไทย', zone: 'morning_market', hintTh: 'ถ่ายภาพเรือนท่าและแผงโกปี้ริมอ่าวไทย', x: 24, z: 2, radius: 22 },
  { id: 'observatory', labelTh: 'หอดูดาวชิโนโปรตุกีส', zone: 'oldtown', hintTh: 'ถ่ายภาพหอดูดาวข้างตึกชิโนเมืองใต้ (เปิดกลางคืน!)', x: 17, z: 15.5, radius: 18 },
  { id: 'rice_terraces', labelTh: 'จุดชมวิวเขาตะปูอันดามัน', zone: 'mountain', hintTh: 'ถ่ายภาพผาหินปูนกลางทะเลอันดามัน', x: 0, z: -4, radius: 26 },
  { id: 'waterfall', labelTh: 'เวิ้งหินปูนและถ้ำมรกต', zone: 'waterfall', hintTh: 'ถ่ายภาพผาหินปูนและทะเลน้ำใสมรกต', x: 0, z: -8, radius: 22 },
  { id: 'market', labelTh: 'งานบุญปักษ์ใต้และเวทีโนรา', zone: 'night_market', hintTh: 'ถ่ายภาพตลาดนัดคนเดินฝั่งอ่าวไทย', x: -6, z: 2, radius: 20 },
  { id: 'homestay', labelTh: 'สวนยางและทุเรียนฝั่งอ่าวไทย', zone: 'homestay', hintTh: 'ถ่ายภาพสวนยางพาราและคาเฟ่โกปี้ชาวสวน', x: -4, z: 6, radius: 22 },
];

// 28 Authentic Thai Temple Siamsie (เซียมซี) Fortune Predictions
export const SIAMSIE_FORTUNES: SiamsieFortune[] = [
  { number: 1, levelTh: 'ดีมาก', titleTh: 'ปฐมฤกษ์มงคล ดั่งแสงทองบนดอยสุเทพ', poemTh: 'อาทิตย์ขึ้นพ้นม่านหมอกส่องเวียงเหนือ\nสิ่งดีงามหลั่งไหลมาดังสายน้ำปิง', workTh: 'เริ่มต้นสิ่งใหม่จะรุ่งเรือง ผู้ใหญ่เอ็นดูสนับสนุน', moneyTh: 'มีลาภลอยและรายได้เสริมเกินคาดหมาย', loveTh: 'คนโสดพบมิตรแท้ คนมีคู่รักหวานชื่น', healthTh: 'แข็งแรงสมบูรณ์ สดชื่นแจ่มใส' },
  { number: 2, levelTh: 'ดี', titleTh: 'สายลมหนาวพัดพาข่าวดี', poemTh: 'ดอกเอื้องผึ้งผลิบานกลางป่าสน\nข่าวดีจากแดนไกลกำลังเดินทางมาถึง', workTh: 'งานที่รอคอยคำตอบจะสำเร็จลุล่วงด้วยดี', moneyTh: 'การเงินคล่องตัว พอมีเหลือเก็บออม', loveTh: 'เข้าใจกันมากขึ้น พูดคุยด้วยเหตุผล', healthTh: 'พักผ่อนให้เพียงพอ ร่างกายจะสดใส' },
  { number: 3, levelTh: 'ปานกลาง', titleTh: 'น้ำนิ่งไหลลึก ค่อยเป็นค่อยไป', poemTh: 'ลำธารใสไหลเย็นผ่านโขดหิน\nใจเย็นไว้เถิดจึงจะถึงฝั่งฝัน', workTh: 'อย่าเร่งรีบ ค่อยๆ ตรวจรายละเอียดจะไร้ข้อผิดพลาด', moneyTh: 'ใช้จ่ายพอประมาณ หลีกเลี่ยงการลงทุนเสี่ยง', loveTh: 'ค่อยๆ ศึกษานิสัยใจคอกันไปก่อน', healthTh: 'ระวังอาการปวดเมื่อยจากการเดินทางไกล' },
  { number: 4, levelTh: 'ดีมาก', titleTh: 'โคมยี่เป็งลอยสูงสู่ฟากฟ้า', poemTh: 'แสงประทีปสว่างไสวไร้เมฆหมอก\nคำอธิษฐานอันบริสุทธิ์จักสมปรารถนา', workTh: 'ผลงานโดดเด่นได้รับคำชื่นชมจากชุมชน', moneyTh: 'ค้าขายรุ่งเรือง กำไรงามกว่าทุกวัน', loveTh: 'สมหวังดังใจ ครอบครัวอบอุ่นเป็นสุข', healthTh: 'พลังใจและพลังกายเต็มเปี่ยม' },
  { number: 5, levelTh: 'ดี', titleTh: 'เสียงสะล้อซึงกล่อมใจให้สงบ', poemTh: 'ท่วงทำนองอ่อนหวานลอยข้ามขุนเขา\nปัญหาที่ค้างคาจะคลี่คลายอย่างนุ่มนวล', workTh: 'มิตรสหายร่วมมือร่วมใจ ช่วยให้งานเสร็จไว', moneyTh: 'ได้รับค่าตอบแทนจากความขยันขันแข็ง', loveTh: 'มีเกณฑ์ได้รับของขวัญหรือคำชมน่ารักๆ', healthTh: 'ควรออกกำลังกายเบาๆ ยามเช้า' },
  { number: 6, levelTh: 'ระมัดระวัง', titleTh: 'ม่านหมอกหนา ต้องถือตะเกียงนำทาง', poemTh: 'ทางขึ้นดอยมีโค้งชันและหมอกลง\nจงมีสติรอบคอบและฟังคำเตือนผู้ใหญ่', workTh: 'ตรวจสอบสัญญาก่อนตัดสินใจทำสิ่งสำคัญ', moneyTh: 'เก็บเงินสำรองไว้ อย่าเพิ่งให้ใครหยิบยืม', loveTh: 'อย่าใจร้อนในคำพูด รักษาความสงบไว้ก่อน', healthTh: 'ดูแลร่างกายให้อบอุ่น ระวังอากาศเปลี่ยน' },
  { number: 7, levelTh: 'ดีมาก', titleTh: 'สายรุ้งพาดผ่านน้ำตกผาหลวง', poemTh: 'หลังฝนพรำฟ้าย่อมเปิดสว่างสดใส\nโชคลาภเจ็ดสีรออยู่ตรงหน้าเจ้าแล้ว', workTh: 'โอกาสใหม่กำลังเข้ามา จงกล้าคว้าไว้', moneyTh: 'มีโชคจากการค้าขายและงานสร้างสรรค์', loveTh: 'เสน่ห์แรง มีคนแอบชื่นชมอยู่ไม่ใกล้ไม่ไกล', healthTh: 'หายจากความเหนื่อยล้า จิตใจเบิกบาน' },
  { number: 8, levelTh: 'ดี', titleTh: 'ผ้าซิ่นตีนจกทอสวยด้วยความเพียร', poemTh: 'เส้นด้ายทีละเส้นถักทอเป็นลวดลายงาม\nความอดทนจะแปรเปลี่ยนเป็นเกียรติยศ', workTh: 'งานฝีมือและงานละเอียดจะสร้างชื่อเสียง', moneyTh: 'รายรับเข้ามาสม่ำเสมอไม่ขาดสาย', loveTh: 'รักมั่นคงดั่งลายผ้าที่ทอแน่นหนา', healthTh: 'ดื่มน้ำอุ่นและทานผักสดจะดีมาก' },
  { number: 9, levelTh: 'ดีมาก', titleTh: 'พระธาตุทองคำเปล่งประกาย', poemTh: 'บุญกุศลที่สั่งสมมาดลบันดาล\nความสำเร็จยิ่งใหญ่กำลังปรากฏแก่ตา', workTh: 'ได้รับการเลื่อนขั้นหรือไว้วางใจในหน้าที่สำคัญ', moneyTh: 'เงินทองไหลมาเทมา มีโชคลาภจากความดี', loveTh: 'พบคู่คิดที่คอยส่งเสริมซึ่งกันและกัน', healthTh: 'จิตใจผ่องใส สุขภาพแข็งแรงยิ่ง' },
  { number: 10, levelTh: 'ปานกลาง', titleTh: 'เรือข้ามฟากแม่ปิง', poemTh: 'คลื่นลมสงบบ้างแรงบ้างเป็นธรรมดา\nถือพายให้มั่นคงแล้วย่อมพ้นคุ้งน้ำ', workTh: 'ต้องพึ่งพาตนเองเป็นหลักในช่วงนี้', moneyTh: 'พอมีพอใช้ ไม่ขัดสนแต่ยังไม่ควรฟุ่มเฟือย', loveTh: 'ความสัมพันธ์ราบรื่นแต่ต้องการเวลาเอาใจใส่', healthTh: 'ควรหลีกเลี่ยงการนอนดึกเกินไป' },
  { number: 11, levelTh: 'ดี', titleTh: 'ช้างเผือกคู่บารมีแห่งล้านนา', poemTh: 'ก้าวเดินอย่างมั่นคงดั่งพญาคชสาร\nไม่มีอุปสรรคใดขวางความตั้งใจได้', workTh: 'ความกล้าหาญจะนำพาไปสู่ความสำเร็จ', moneyTh: 'มีรายได้ก้อนเล็กๆ รวมกันเป็นก้อนใหญ่', loveTh: 'ผู้ใหญ่สนับสนุนความสัมพันธ์', healthTh: 'แข็งแรงดีมาก แต่อย่าหักโหมจนเกินไป' },
  { number: 12, levelTh: 'ระมัดระวัง', titleTh: 'ลมพัดตุงปลิวไสวกลางลานวัด', poemTh: 'สิ่งใดไม่แน่นอนย่อมผันแปรตามลม\nยึดมั่นความซื่อสัตย์จักปลอดภัยเสมอ', workTh: 'ระวังการสื่อสารคลาดเคลื่อนกับเพื่อนร่วมงาน', moneyTh: 'ตรวจสอบบิลและรายจ่ายให้รอบคอบ', loveTh: 'เปิดใจฟังอีกฝ่ายให้มากก่อนตัดสิน', healthTh: 'ระวังอาหารรสจัดเกินไป' },
  { number: 13, levelTh: 'ดี', titleTh: 'ดอกชมพูภูพิงค์บานสะพรั่ง', poemTh: 'สีชมพูระเรื่อแต่งแต้มหุบเขา\nชีวิตเต็มไปด้วยรอยยิ้มและมิตรภาพ', workTh: 'เหมาะแก่การพบปะสร้างเครือข่ายใหม่ๆ', moneyTh: 'ได้ของกำนัลหรือส่วนลดถูกใจ', loveTh: 'ความรักสดใสเบิกบานดั่งดอกไม้ฤดูหนาว', healthTh: 'อารมณ์ดีช่วยให้อนามัยสมบูรณ์' },
  { number: 14, levelTh: 'ดีมาก', titleTh: 'ขบวนรถไฟสายเหนือเปิดเส้นทาง', poemTh: 'เสียงหวูดรถไฟดังก้องเรียกการเดินทาง\nจุดหมายใหม่เต็มไปด้วยสมบัติและเรื่องดี', workTh: 'การเดินทางหรือโยกย้ายจะนำโชคลาภมาให้', moneyTh: 'ค้าขายต่างถิ่นได้กำไรเป็นกอบเป็นกำ', loveTh: 'มีโอกาสได้พบคนที่ถูกใจระหว่างเดินทาง', healthTh: 'กระปรี้กระเปร่า พร้อมผจญภัย' },
  { number: 15, levelTh: 'ปานกลาง', titleTh: 'กาแฟดริปหอมกรุ่นยามสาย', poemTh: 'รสขมเล็กน้อยชวนให้ตื่นรู้และชื่นใจ\nอุปสรรคเล็กน้อยจะกลายเป็นบทเรียนมีค่า', workTh: 'แก้ปัญหาเฉพาะหน้าได้อย่างคล่องแคล่ว', moneyTh: 'สมดุลระหว่างรายรับกับรายจ่าย', loveTh: 'มีเรื่องเล็กๆ ให้ง้อกันพอน่ารัก', healthTh: 'ผ่อนคลายความเครียดด้วยการชมวิวภูเขา' },
  { number: 16, levelTh: 'ดี', titleTh: 'ขันโตกเต็มสำรับแห่งความอุดม', poemTh: 'ข้าวเหนียวร้อนแกงฮังเลหอมทั่วเรือน\nความเอื้อเฟื้อจะดึงดูดมิตรแท้เข้ามา', workTh: 'ทำงานเป็นทีมแล้วได้ผลลัพธ์ยอดเยี่ยม', moneyTh: 'มีกินมีใช้ไม่ขาด อุดมสมบูรณ์ดีมาก', loveTh: 'ได้ใช้เวลาอบอุ่นกับคนที่รัก', healthTh: 'เจริญอาหาร พักผ่อนได้เต็มที่' },
  { number: 17, levelTh: 'ดีมาก', titleTh: 'บัวหิมะเบ่งบานกลางถ้ำผาคำ', poemTh: 'ของล้ำค่าย่อมซ่อนอยู่ในที่ลึกที่สุด\nความเพียรพยายามของเจ้ากำลังผลิดอก', workTh: 'ความสำเร็จที่รอคอยมานานกำลังมาถึง', moneyTh: 'ได้ผลตอบแทนก้อนโตคุ้มค่าเหนื่อย', loveTh: 'คนรักจริงใจและซื่อสัตย์ต่อกัน', healthTh: 'สุขภาพฟื้นตัวดีขึ้นอย่างเห็นได้ชัด' },
  { number: 18, levelTh: 'ระมัดระวัง', titleTh: 'ฝนตกหนักกลางป่าผาหลวง', poemTh: 'เมื่อพายุมาก็ควรหลบเข้าใต้ชายคา\nรอจังหวะฟ้าเปิดแล้วค่อยก้าวเดินต่อ', workTh: 'ชะลอแผนใหญ่ไว้ชั่วคราว รอเวลาที่เหมาะกว่า', moneyTh: 'งดซื้อของฟุ่มเฟือยในระยะนี้', loveTh: 'ให้เวลาซึ่งกันและกันทบทวนความรู้สึก', healthTh: 'ระวังเปียกฝนหรือเป็นหวัด' },
  { number: 19, levelTh: 'ดี', titleTh: 'เสียงกระดิ่งลมบนวิหารหลวง', poemTh: 'กังวานใสปลุกใจให้เบิกบาน\nเรื่องดีงามกำลังทยอยเข้ามาทีละเรื่อง', workTh: 'ไอเดียสร้างสรรค์ได้รับการตอบรับดี', moneyTh: 'โชคเล็กๆ จากการเสี่ยงทายหรือร่วมสนุก', loveTh: 'มีรอยยิ้มและบทสนทนาที่แสนสุข', healthTh: 'สุขภาพจิตใจสงบและสดชื่น' },
  { number: 20, levelTh: 'ปานกลาง', titleTh: 'สะพานไม้ไผ่ข้ามลำธาร', poemTh: 'ก้าวช้าๆ อย่างมั่นคงก็จะข้ามได้สบาย\nอย่าประมาทในเรื่องเล็กน้อย', workTh: 'จัดลำดับความสำคัญให้ดีจะไม่เหนื่อยเกิน', moneyTh: 'วางแผนออมเงินทีละนิดจะเห็นผลในไม่ช้า', loveTh: 'พูดจาอ่อนหวานจะช่วยรักษาใจกัน', healthTh: 'เดินเล่นรับแดดอ่อนยามเช้าช่วยเพิ่มพลัง' },
  { number: 21, levelTh: 'ดีมาก', titleTh: 'ดาวมงคลจรัสแสงเหนือกาดเย็น', poemTh: 'ค่ำคืนแห่งความสุขและความสมหวัง\nทุกความตั้งใจดีจักได้รับผลตอบแทนงาม', workTh: 'มีชื่อเสียงโด่งดังในสิ่งที่ถนัด', moneyTh: 'มีลาภจากงานเทศกาลและการค้าขาย', loveTh: 'ความรักโรแมนติกเหมือนแสงโคมยามค่ำ', healthTh: 'แข็งแรงมีชีวิตชีวา' },
  { number: 22, levelTh: 'ดี', titleTh: 'เมล็ดพันธุ์ชาอู่หลงกลางสายหมอก', poemTh: 'ดินดีน้ำดีต้นไม้ย่อมเติบโตงดงาม\nสิ่งที่เจ้าลงแรงไว้กำลังผลิใบอ่อน', workTh: 'โครงการระยะยาวเริ่มเห็นผลดีชัดเจน', moneyTh: 'มีเงินหมุนเวียนคล่องมือ', loveTh: 'ความผูกพันเติบโตอย่างมั่นคง', healthTh: 'สดชื่นแจ่มใสรับอากาศบริสุทธิ์' },
  { number: 23, levelTh: 'ระมัดระวัง', titleTh: 'ประตูไม้สักต้องไขให้ถูกดอก', poemTh: 'ปัญหาทุกอย่างมีทางออกเสมอ\nเพียงแต่ต้องใช้ความอดทนและสติปัญญา', workTh: 'อย่าใจร้อนแก้ปัญหา ลองปรึกษาผู้รู้', moneyTh: 'ระวังของมีค่าตกหล่นหรือสูญหาย', loveTh: 'อย่าเก็บความน้อยใจไว้คนเดียว', healthTh: 'พักสายตาและผ่อนคลายหัวใจ' },
  { number: 24, levelTh: 'ดีมาก', titleTh: 'มงกุฎดอกมะลิหอมแห่งปี๋ใหม่เมือง', poemTh: 'ความเย็นกายเย็นใจดั่งน้ำขมิ้นส้มป่อย\nพรอันประเสริฐจากสิ่งศักดิ์สิทธิ์คุ้มครองเจ้า', workTh: 'ราบรื่นไร้อุปสรรค ทุกฝ่ายให้ความร่วมมือ', moneyTh: 'มั่งคั่งมั่นคง สมหวังเรื่องเงินทอง', loveTh: 'รักอบอุ่นเปี่ยมด้วยเมตตาต่อกัน', healthTh: 'กายใจผ่องใส ปราศจากโรคภัย' },
  { number: 25, levelTh: 'ดี', titleTh: 'ระฆังเงินดังก้องลานพระธาตุ', poemTh: 'บุญหนุนนำและชื่อเสียงขจรไกล\nทำดีวันนี้ผลดีรออยู่เบื้องหน้า', workTh: 'เหมาะแก่การแสดงความสามารถให้คนเห็น', moneyTh: 'มีเกณฑ์ได้รับรางวัลหรือโบนัสพิเศษ', loveTh: 'พบปะพูดคุยถูกคออย่างยิ่ง', healthTh: 'แข็งแรงและมีพลังทำงาน' },
  { number: 26, levelTh: 'ปานกลาง', titleTh: 'นกขมิ้นบินกลับรังยามเย็น', poemTh: 'ไม่ว่าจะไปไกลเพียงใดบ้านก็ยังอบอุ่นเสมอ\nกลับไปเติมพลังใจกับครอบครัวและเพื่อนแท้', workTh: 'พักหายใจสักนิดก่อนเริ่มงานใหญ่รอบใหม่', moneyTh: 'รายได้พอดีตัว ไม่เดือดร้อน', loveTh: 'คนใกล้ตัวคอยห่วงใยอยู่เสมอ', healthTh: 'นอนหลับให้สนิทเพื่อฟื้นฟูร่างกาย' },
  { number: 27, levelTh: 'ดี', titleTh: 'ไผ่เขียวลู่ลมไม่หักโค่น', poemTh: 'ความอ่อนโยนคือพลังที่ยิ่งใหญ่ที่สุด\nปรับตัวเข้ากับสถานการณ์แล้วจะชนะทุกสิ่ง', workTh: 'ยืดหยุ่นในการทำงานจะพาไปถึงเป้าหมาย', moneyTh: 'มีคนแนะนำช่องทางสร้างรายได้ใหม่', loveTh: 'เปิดใจรับความสุขใหม่ๆ รอบตัว', healthTh: 'ร่างกายยืดหยุ่นและสดชื่นดี' },
  { number: 28, levelTh: 'ดีมาก', titleTh: 'อัศวินแสงทองคุ้มครองเวียงเหนือ', poemTh: 'ปิดท้ายใบที่ยี่สิบแปดด้วยสิริมงคลสูงสุด\nจงก้าวเดินอย่างมั่นใจ สวรรค์เปิดทางแล้ว!', workTh: 'ความสำเร็จยิ่งใหญ่เกินความคาดหมาย', moneyTh: 'โชคลาภก้อนใหญ่กำลังรอต้อนรับ', loveTh: 'พบคู่บุญที่เข้าใจและเคียงข้างตลอดไป', healthTh: 'แข็งแรงสมบูรณ์ เปี่ยมพลังชีวิต' },
];

// Rich Prize Pool for the Star-Pulling Raffle Fair Booth (ซุ้มสอยดาว)
export const STAR_FAIR_PRIZES: StarFairPrize[] = [
  { id: 'prize_bear', itemId: 'trophy_temple_fair_bear', labelTh: 'ตุ๊กตาช้างน้อยงานวัด (รางวัลใหญ่!)', bonusBaht: 180, rarity: 'legendary', weight: 8, shelfColorHex: '#f59e0b' },
  { id: 'prize_lantern', itemId: 'amulet_yipeng_lantern', labelTh: 'โคมยี่เป็งทองคำ', bonusBaht: 120, rarity: 'rare', weight: 14, shelfColorHex: '#fbbf24' },
  { id: 'prize_tinjok', itemId: 'textile_tin_jok', labelTh: 'ผ้าซิ่นตีนจกทอมือ', bonusBaht: 150, rarity: 'legendary', weight: 7, shelfColorHex: '#ec4899' },
  { id: 'prize_rhythm', itemId: 'trophy_rhythm_star', labelTh: 'รางวัลสะล้อทองคำจำลอง', bonusBaht: 200, rarity: 'legendary', weight: 5, shelfColorHex: '#eab308' },
  { id: 'prize_coffee', itemId: 'gift_coffee_beans', labelTh: 'ชุดเมล็ดกาแฟดอยอาราบิก้า', bonusBaht: 60, rarity: 'rare', weight: 16, shelfColorHex: '#059669' },
  { id: 'prize_khaosoi', itemId: 'food_khao_soi_tat', labelTh: 'กล่องของฝากข้าวซอยตัด', bonusBaht: 30, rarity: 'common', weight: 22, shelfColorHex: '#f97316' },
  { id: 'prize_malai', itemId: 'amulet_malai', labelTh: 'พวงมาลัยดอกมะลิหอม', bonusBaht: 35, rarity: 'common', weight: 22, shelfColorHex: '#facc15' },
  { id: 'prize_postcard', itemId: 'postcard_uncle_doi', labelTh: 'โปสการ์ดวิวเวียงเหนือ', bonusBaht: 45, rarity: 'common', weight: 20, shelfColorHex: '#a855f7' },
  { id: 'prize_tea', itemId: 'conv_tea_bottled', labelTh: 'ชาเขียวมะลิเย็นชื่นใจ', bonusBaht: 20, rarity: 'common', weight: 26, shelfColorHex: '#22c55e' },
  { id: 'prize_chips', itemId: 'conv_snack_chips', labelTh: 'ขนมกรุบกรอบงานวัด', bonusBaht: 20, rarity: 'common', weight: 26, shelfColorHex: '#ef4444' },
  { id: 'prize_strawberry', itemId: 'food_strawberry_fresh', labelTh: 'กล่องสตรอว์เบอร์รีดอยสด', bonusBaht: 55, rarity: 'rare', weight: 15, shelfColorHex: '#e11d48' },
  { id: 'prize_soda', itemId: 'conv_soda_lychee', labelTh: 'โซดาลิ้นจี่ซ่าสะใจ', bonusBaht: 25, rarity: 'common', weight: 24, shelfColorHex: '#38bdf8' },
];

/** Default shared online room — everyone joins automatically when entering the game */
export const DEFAULT_SHARED_ROOM = 'wiangnuea-main';

/** 4 Clearly Labeled Convenience Store Zones (Physical + Modal Single Source of Truth) */
export const CONVENIENCE_ZONES: Array<{
  id: 'dessert' | 'savory' | 'drinks' | 'essentials';
  titleTh: string;
  shortLabelTh: string;
  colorHex: string;
  icon: string;
  itemIds: string[];
}> = [
  {
    id: 'dessert',
    titleTh: '1. โซนของหวาน',
    shortLabelTh: 'ของหวาน',
    colorHex: '#f472b6',
    icon: '🍡',
    itemIds: ['food_khao_soi_tat', 'food_khao_puk_nga', 'food_khao_tan', 'food_khanom_jok', 'food_strawberry_fresh'],
  },
  {
    id: 'savory',
    titleTh: '2. โซนของคาว',
    shortLabelTh: 'ของคาว',
    colorHex: '#fb923c',
    icon: '🍜',
    itemIds: ['conv_instant_cup', 'conv_onigiri_larb', 'conv_snack_chips', 'food_salapao_doi', 'food_moo_ping_sticky'],
  },
  {
    id: 'drinks',
    titleTh: '3. โซนขายน้ำ/เครื่องดื่ม',
    shortLabelTh: 'เครื่องดื่ม',
    colorHex: '#38bdf8',
    icon: '🥤',
    itemIds: ['conv_soda_lychee', 'conv_tea_bottled', 'conv_milk_carton', 'food_nam_samunprai', 'food_doi_coffee'],
  },
  {
    id: 'essentials',
    titleTh: '4. โซนสิ่งของเครื่องใช้',
    shortLabelTh: 'ของใช้',
    colorHex: '#34d399',
    icon: '🧺',
    itemIds: ['conv_herbal_balm', 'conv_raincoat', 'tool_fish_bucket', 'tool_mortar_stone', 'amulet_incense_sacred'],
  },
];

/** Pickable Flowers Catalog & NPC Trade Rewards */
export const FLOWER_CATALOG: Array<{
  id: string;
  nameTh: string;
  colorHex: string;
  zone: ZoneId;
  tradeValueBaht: number;
  tradeRewardItemId: string;
}> = [
  { id: 'cosmos_pink', nameTh: 'ดอกคอสมอสสีชมพู', colorHex: '#f472b6', zone: 'flower_garden', tradeValueBaht: 45, tradeRewardItemId: 'amulet_malai' },
  { id: 'lavender_mist', nameTh: 'ดอกลาเวนเดอร์สายหมอก', colorHex: '#a78bfa', zone: 'homestay', tradeValueBaht: 55, tradeRewardItemId: 'food_nam_samunprai' },
  { id: 'marigold_sun', nameTh: 'ดอกดาวเรืองทองคำ', colorHex: '#fbbf24', zone: 'homestay', tradeValueBaht: 40, tradeRewardItemId: 'amulet_incense_sacred' },
  { id: 'euang_phung', nameTh: 'ดอกเอื้องผึ้งล้านนา', colorHex: '#fde047', zone: 'flower_garden', tradeValueBaht: 75, tradeRewardItemId: 'herb_euang_phung' },
];

/** 3 Lost Items inside the Homestay dry-land flower garden area */
export const HOMESTAY_LOST_ITEMS: Array<{
  id: string;
  nameTh: string;
  clueTh: string;
  x: number;
  z: number;
  colorHex: string;
}> = [
  { id: 'hs_scarf', nameTh: 'ผ้าพันคอไหมสีลาเวนเดอร์', clueTh: 'ตกอยู่ข้างแปลงดอกลาเวนเดอร์ฝั่งตะวันตกของลานแห้ง', x: -12.5, z: -2.0, colorHex: '#a78bfa' },
  { id: 'hs_brooch', nameTh: 'เข็มกลัดดอกเอื้องทอง', clueTh: 'ซ่อนอยู่ใกล้จุดจอดร้านเช่าจักรยานหน้าโฮมสเตย์', x: 7.2, z: 12.2, colorHex: '#fbbf24' },
  { id: 'hs_journal', nameTh: 'สมุดบันทึกเดินทางปกคราม', clueTh: 'วางลืมไว้ข้างซุ้มดอกไม้บนพื้นแห้งฝั่งตะวันออก', x: 11.8, z: -1.8, colorHex: '#38bdf8' },
];

/** 3 Mystery Mountain Stamp Clues replacing the removed Auntie Oun quest */
export const MYSTERY_MOUNTAIN_CLUES: Array<{
  id: string;
  nameTh: string;
  clueTh: string;
  x: number;
  y: number;
  z: number;
}> = [
  { id: 'mt_clue_mist', nameTh: 'ตราประทับที่ 1: เสาหินสายหมอก', clueTh: 'ตั้งอยู่ริมทางเดินคดเคี้ยวช่วงต้นทางขึ้นดอย', x: -10.0, y: 0.2, z: 14.0 },
  { id: 'mt_clue_bend', nameTh: 'ตราประทับที่ 2: แท่นศิลาโค้งเมฆ', clueTh: 'อยู่ข้างทางโค้งกลางเขาก่อนถึงลานวัดยอดดอย', x: 8.5, y: 0.2, z: -3.5 },
  { id: 'mt_clue_peak', nameTh: 'ตราประทับที่ 3: ยอดดอยเหนือเมฆ', clueTh: 'จุดชมวิวสูงสุดของภูเขาศักดิ์สิทธิ์ใกล้ลานวัด', x: 20.5, y: 0.2, z: -29.0 },
];

/** Single Source of Truth mapping check-in chosen career -> bound quest IDs */
export const CAREER_QUEST_MAP: Record<string, string[]> = {
  livestock_pond: ['q_village_laab', 'q_homestay_lost_items'],
  farmer_terrace: ['q_mountain_herbs', 'q_mountain_mystery_stamps'],
  market_vendor: ['q_village_khantoke', 'q_village_laab'],
  chef_lanna: ['q_village_khantoke', 'q_homestay_lost_items'],
  musician_parttime: ['q_village_laab', 'q_oldtown_radio'],
  barista_doi: ['q_homestay_lost_items', 'q_village_khantoke'],
  radio_repair: ['q_oldtown_radio', 'q_oldtown_safe'],
  artist_silver: ['q_village_weaving', 'q_waterfall_lost'],
  elephant_guide: ['q_waterfall_offerings', 'q_mountain_mystery_stamps'],
  weaver_master: ['q_village_weaving', 'q_homestay_lost_items'],
  homestay_host: ['q_homestay_lost_items', 'q_waterfall_offerings'],
  herbal_doctor: ['q_mountain_herbs', 'q_mountain_laplae'],
  treasure_explorer: ['q_mountain_mystery_stamps', 'q_oldtown_safe', 'q_waterfall_lost'],
};


