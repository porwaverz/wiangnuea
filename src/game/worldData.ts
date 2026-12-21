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
    nameTh: 'มอเตอร์ไซค์เวฟ 100 (Wave 100)',
    descTh: 'เวฟ 100 คันเก่งคล่องตัว ขี่ลัดเลาะซอยหมู่บ้านและตลาดได้ไว พร้อมไฟหน้าสว่างยามค่ำ',
    price: 450,
    maxSpeed: 11.5,
    primaryColor: '#dc2626',
    accentColor: '#f8fafc',
    tierLabelTh: 'เริ่มต้นคุ้มค่า (Lv.1+)',
    requiredLevel: 1,
  },
  {
    id: 'pickup',
    nameTh: 'รถกระบะแค็บลุยดอย',
    descTh: 'รถกระบะช่วงล่างแกร่ง บรรทุกของฝากจากกาดและขึ้นดอยสบาย',
    price: 1800,
    maxSpeed: 13.5,
    primaryColor: '#0284c7',
    accentColor: '#cbd5e1',
    tierLabelTh: 'ทนทานลุยทางชัน (Lv.2+)',
    requiredLevel: 2,
  },
  {
    id: 'sedan',
    nameTh: 'รถเก๋งซีดานเมืองเหนือ',
    descTh: 'ขับนุ่มเงียบ แอร์เย็นสบาย เหมาะขับชมย่านตึกแถวและห้างหรู',
    price: 3400,
    maxSpeed: 15.2,
    primaryColor: '#475569',
    accentColor: '#e2e8f0',
    tierLabelTh: 'นุ่มนวลหรูมีระดับ (Lv.3+)',
    requiredLevel: 3,
  },
  {
    id: 'benz',
    nameTh: 'รถเบนซ์หรูเวียงเหนือ',
    descTh: 'ซีดานหรูระดับผู้บริหาร ดาวสามแฉกโดดเด่น ไฟหน้าส่องไกลชัดเจน',
    price: 6800,
    maxSpeed: 17.0,
    primaryColor: '#111827',
    accentColor: '#e5e7eb',
    tierLabelTh: 'หรูหราระดับพรีเมียม (Lv.4+)',
    requiredLevel: 4,
  },
  {
    id: 'ferrari',
    nameTh: 'รถซูเปอร์คาร์เฟอร์รารี่',
    descTh: 'สปอร์ตแดงเพลิงความเร็วสูงที่สุดในเวียงเหนือ ไฟหน้าสว่างจ้าในคืนมืด',
    price: 12500,
    maxSpeed: 21.0,
    primaryColor: '#b91c1c',
    accentColor: '#fbbf24',
    tierLabelTh: 'ซูเปอร์คาร์ระดับตำนาน (Lv.5+)',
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
    nameTh: 'หมู่บ้านชนบทล้านนา',
    subtitleTh: 'บ้านชั้นเดียวเดินเข้าได้ ครัวไม้สัก ร้านเช่าจักรยาน-เรือ วัดพื้นทองมีเซียมซี โชว์รูม+บ้านเสี่ยชัย และสถานีรถไฟ',
    closesInRain: false,
    spawnPos: [0, 14],
    housePos: [-28, -4],
    houseRotY: Math.PI / 2,
    landmarkPos: [0, -34],
    musicMood: 'serene',
    skyDayHex: 0x93e2ff,
    skySunsetHex: 0xe68438,
    skyNightHex: 0x162447,
    fogDensity: 0.0042,
    descriptionTh: 'หมู่บ้านหลักแห่งเวียงเหนือ บ้านชั้นเดียวเรียงตรงเชื่อมต่อด้วยถนนลาดยาง ครัวไม้สักตกแต่งครบ ร้านสะดวกซื้อกว้างมีแคชเชียร์ โชว์รูมพร้อมบ้านเสี่ยชัย และร้านเช่าจักรยาน-เรือ',
  },
  waterfall: {
    id: 'waterfall',
    nameTh: 'น้ำตกผาหลวงลี้ลับ',
    subtitleTh: 'สถานีรถไฟน้ำตกผาหลวง น้ำตก ๓ ชั้น สะพานไม้ ลำธารว่ายน้ำชมปลา และกล้องหาย (ปิดเมื่อฝนตก)',
    closesInRain: true,
    spawnPos: [4.8, 25],
    housePos: [22, 18],
    houseRotY: -Math.PI / 2,
    landmarkPos: [0, -24],
    musicMood: 'mystic',
    skyDayHex: 0x8beeff,
    skySunsetHex: 0xd97434,
    skyNightHex: 0x13203d,
    fogDensity: 0.0062,
    descriptionTh: 'หุบผาป่าเขาสีเขียวขจี น้ำตกสายรุ้ง ลำธารเย็นว่ายน้ำได้ ศาลผูกผ้าเจ็ดสี และสถานีรถไฟน้ำตกผาหลวง (ปิดทุกครั้งเมื่อฝนตก)',
  },
  mountain: {
    id: 'mountain',
    nameTh: 'ภูเขาและดอยศักดิ์สิทธิ์',
    subtitleTh: 'วัดใหญ่ยอดดอยพื้นทองมีเซียมซี นักรบโบราณ ถ้ำสมุนไพร ร้านของฝากใหญ่ และสถานีรถไฟยอดดอย',
    closesInRain: true,
    spawnPos: [-6, 26],
    housePos: [-26, -4],
    houseRotY: Math.PI / 2,
    landmarkPos: [14, -28],
    musicMood: 'mystic',
    skyDayHex: 0xbae6fd,
    skySunsetHex: 0xe6883c,
    skyNightHex: 0x15254a,
    fogDensity: 0.0056,
    descriptionTh: 'ยอดดอยสีเขียวเหนือทะเลหมอก มีวัดยอดดอยพื้นทองพร้อมเซียมซี นักรบโบราณให้ประลองดาบ ถ้ำสมุนไพร และสถานีรถไฟเชื่อมทั่วเวียงเหนือ (ปิดเมื่อฝนตก)',
  },
  oldtown: {
    id: 'oldtown',
    nameTh: 'เมืองเก่า หอดูดาว และห้างหรูเวียงเหนือ',
    subtitleTh: 'ตึกแถวเข้าได้ทุกหลัง หอดูดาวเมืองเก่า ห้างหรูพลาซ่าขนาดยักษ์ และสถานีรถไฟเมืองเก่า',
    closesInRain: false,
    spawnPos: [0, 22],
    housePos: [28, -12],
    houseRotY: -Math.PI / 2,
    landmarkPos: [0, -18],
    musicMood: 'market',
    skyDayHex: 0xd1efff,
    skySunsetHex: 0xe68a3d,
    skyNightHex: 0x18274d,
    fogDensity: 0.0046,
    descriptionTh: 'ย่านตึกแถวชั้นเดียวเดินเข้าได้ทุกหลัง หอดูดาวชมดวงจันทร์-ดวงดาว ห้างหรูเวียงเหนือพลาซ่าขนาดใหญ่พร้อมพนักงานหรู และสถานีรถไฟเมืองเก่า',
  },
  morning_market: {
    id: 'morning_market',
    nameTh: 'กาดเช้ากลางหมอก',
    subtitleTh: 'เปิดบริการ 04:00 – 08:30 น. • 10 ร้านค้า แผงว่างขายของเอง และสถานีรถไฟกาดเช้า',
    openHour: 4,
    closeHour: 8.5,
    closesInRain: false,
    spawnPos: [0, 24],
    housePos: [-25, -18],
    houseRotY: 0,
    landmarkPos: [0, 0],
    musicMood: 'market',
    skyDayHex: 0xc2e6ff,
    skySunsetHex: 0xe38b3c,
    skyNightHex: 0x192a4f,
    fogDensity: 0.0068,
    descriptionTh: 'กาดเช้าใต้แสงโคมยามสาง 04:00–08:30 น. มีแผงลอยเต็มอิ่ม โต๊ะไม้กินข้าว ห้องน้ำสาธารณะ และสถานีรถไฟกาดเช้า',
  },
  night_market: {
    id: 'night_market',
    nameTh: 'ตลาดเย็นถนนคนเดิน',
    subtitleTh: 'เปิดบริการ 15:00 – 21:30 น. • แสงสีหรูหรา เวทีนักร้องสด ซุ้มสอยดาว และสถานีรถไฟถนนคนเดิน',
    openHour: 15,
    closeHour: 21.5,
    closesInRain: false,
    spawnPos: [0, 25],
    housePos: [26, 14],
    houseRotY: -Math.PI / 2,
    landmarkPos: [0, -14],
    musicMood: 'festive',
    skyDayHex: 0xfed7aa,
    skySunsetHex: 0xd97336,
    skyNightHex: 0x1c2048,
    fogDensity: 0.0048,
    descriptionTh: 'ถนนคนเดินยามเย็น-ค่ำ 15:00–21:30 น. โคมยี่เป็งส่องสว่าง เวทีนักร้องสด ซุ้มสอยดาวรางวัลเพียบ และสถานีรถไฟถนนคนเดิน',
  },
  homestay: {
    id: 'homestay',
    nameTh: 'โฮมสเตย์กลางหุบเขาและน้ำพุร้อน',
    subtitleTh: 'บ้านพักชั้นเดียวเดินเข้านอนได้จริง น้ำตก ไร่ชา คาเฟ่ใหญ่ บ่อน้ำแร่ และสถานีรถไฟหุบเขา',
    closesInRain: false,
    spawnPos: [0, 22],
    housePos: [-20, -16],
    houseRotY: Math.PI / 2,
    landmarkPos: [14, -14],
    musicMood: 'serene',
    skyDayHex: 0xbaf7dc,
    skySunsetHex: 0xe6883c,
    skyNightHex: 0x122b38,
    fogDensity: 0.0052,
    descriptionTh: 'รีสอร์ทโฮมสเตย์กลางหุบเขาสีเขียว มีกระท่อมไม้ชั้นเดียวเข้าพักนอนได้ทุกหลัง คาเฟ่ใหญ่กว้างขวาง บ่อน้ำพุร้อน และสถานีรถไฟหุบเขาโฮมสเตย์',
  },
  flower_garden: {
    id: 'flower_garden',
    nameTh: 'สวนดอกไม้เวียงเหนือ',
    subtitleTh: 'ทุ่งดอกคอสมอส ลาเวนเดอร์ ดาวเรือง ซุ้มกุหลาบ ศาลาชมวิวเช็กอิน และสถานีรถไฟสวนดอกไม้',
    closesInRain: false,
    spawnPos: [0, 22],
    housePos: [-24, -14],
    houseRotY: Math.PI / 2,
    landmarkPos: [0, -8],
    musicMood: 'serene',
    skyDayHex: 0xa5e8ff,
    skySunsetHex: 0xf09250,
    skyNightHex: 0x1a284f,
    fogDensity: 0.004,
    descriptionTh: 'สวนพฤกษศาสตร์และทุ่งดอกไม้หลากสีสันกลางขุนเขา มีซุ้มกุหลาบ ศาลาไม้สักกลางสระบัว มุมถ่ายภาพเช็กอินสวยๆ และสถานีรถไฟสวนดอกไม้',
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
  { id: 'hs_cafe_shop', nameTh: 'คาเฟ่ใหญ่ & ของฝากกลางหุบเขา', signShortTh: 'คาเฟ่ใหญ่กลางหุบเขา', merchandiseKind: 'coffee', ownerTh: 'ป้าอุ่นเรือน', zone: 'homestay', offsetX: -10, offsetZ: 10, colorHex: '#059669', greetingKm: 'เชิญเดินเข้าคาเฟ่ใหญ่ริมหุบเขาได้เลยเจ้า กาแฟดริป ชาอู่หลง และขนมเหนือพร้อมเสิร์ฟ!', itemIds: ['food_doi_coffee', 'gift_coffee_beans', 'food_khao_puk_nga', 'conv_tea_bottled', 'textile_tung_sam_hang'] },

  // Flower Garden Shop
  { id: 'fg_flower_shop', nameTh: 'ร้านชาดอกไม้และของฝากสวนดอกไม้', signShortTh: 'ชาดอกไม้-ของฝากสวน', merchandiseKind: 'souvenir', ownerTh: 'แม่บัวแก้ว', zone: 'flower_garden', offsetX: -12, offsetZ: 10, colorHex: '#ec4899', greetingKm: 'แวะรับชาดอกอัญชัน น้ำผึ้งป่า และโปสการ์ดสวนดอกไม้เวียงเหนือกลับไปเป็นที่ระลึกเจ้า!', itemIds: ['food_nam_samunprai', 'food_doi_coffee', 'postcard_uncle_doi', 'amulet_malai', 'herb_euang_phung'] },
];

export const NPCS: NpcDef[] = [
  { id: 'npc_grandma_kham', nameTh: 'อุ้ยคำ (คุณยายปราชญ์หมู่บ้าน)', titleTh: 'ผู้เฒ่าประจำหมู่บ้านชนบท', zone: 'village', x: -11, z: -8, outfitColor: '#7c2d12', sinhColor: '#b45309', greetingKm: 'มาแล้วก๋าหลานฮัก! งามแต้ๆ วันนี้ช่วยอุ้ยจัดขันโตกหรือลองไปตำน้ำพริกที่ครกไม้สักดูเน้อเจ้า', favoriteCategory: 'food', questId: 'q_village_khantoke', miniGameTrigger: 'arrange_khantoke' },
  { id: 'npc_weaver_noi', nameTh: 'ป้าน้อยช่างทอ', titleTh: 'ครูช่างทอผ้าบ้านทอผ้าชุมชน', zone: 'village', x: 22, z: -1, outfitColor: '#991b1b', sinhColor: '#1e3a8a', greetingKm: 'ยินดีต้อนรับเข้าบ้านทอผ้าชุมชนเจ้า! นั่งกี่ทอผ้าช่วยป้าทอซิ่นตีนจกรับเงินค่าจ้างได้เลยนา', favoriteCategory: 'textile', questId: 'q_village_weaving', miniGameTrigger: 'weave_lanna' },
  { id: 'npc_village_monk', nameTh: 'พระอาจารย์อินตา (วัดเวียงเหนือ)', titleTh: 'พระภิกษุประจำอุโบสถ', zone: 'village', x: 0, z: -36, outfitColor: '#d97706', sinhColor: '#b45309', greetingKm: 'เจริญพรโยม เข้ามาไหว้พระประธานทองคำและเสี่ยงทายเซียมซีในวิหารใหญ่ได้ตามศรัทธาเถิด', favoriteCategory: 'amulet', isMonk: true },
  { id: 'npc_fair_attendant', nameTh: 'น้องดาว (ซุ้มสอยดาวงานวัด)', titleTh: 'ผู้ดูแลซุ้มสอยดาว', zone: 'village', x: -16, z: -18.5, outfitColor: '#ec4899', sinhColor: '#f59e0b', greetingKm: 'มาเลยเจ้า! ซุ้มสอยดาวงานวัดเวียงเหนือ ของรางวัลเพียบเต็มชั้น สอยดาวลุ้นโชคกันเถอะนา!', favoriteCategory: 'amulet', questId: 'q_village_laab', miniGameTrigger: 'temple_fair' },
  { id: 'npc_job_recruiter', nameTh: 'นายหน้าจัดหางานล้านนา (พ่อเลี้ยงสมชาย)', titleTh: 'สำนักงานจัดหางานประจำหมู่บ้าน', zone: 'village', x: -4, z: -12, outfitColor: '#1e3a8a', sinhColor: '#334155', greetingKm: 'สวัสดีเจ้า! ถ้าอยากสมัครงานใหม่หรือย้ายสายอาชีพ มาติดต่อที่นายหน้าได้ตลอดเลยเน้อ ขอบใจ๋หลายๆ', favoriteCategory: 'gift', isRecruiter: true },
  { id: 'npc_mahout_chai', nameTh: 'ควาญชัยแห่งปางช้าง', titleTh: 'ผู้ดูแลปางช้างอนุรักษ์', zone: 'village', x: 31, z: -12, outfitColor: '#166534', sinhColor: '#3f6212', greetingKm: 'ช้างน้อยอารมณ์ดีขนาดเลยเจ้า ลองดีดซึงสีสะล้อกล่อมช้างดูไหมนา?', favoriteCategory: 'herb', miniGameTrigger: 'rhythm_salo_sueng' },
  { id: 'npc_car_dealer', nameTh: 'เสี่ยชัย (เจ้าของโชว์รูมรถเวียงเหนือ)', titleTh: 'เจ้าของร้านขายรถประจำหมู่บ้าน', zone: 'village', x: 14, z: 22.5, outfitColor: '#0369a1', sinhColor: '#1e293b', greetingKm: 'ยินดีต้อนรับสู่โชว์รูมรถใหญ่เวียงเหนือครับ! มีโชว์ทั้งมอเตอร์ไซค์เวฟ 100 กระบะ เก๋ง เบนซ์ และเฟอร์รารี่!', favoriteCategory: 'gift' },

  // Waterfall NPCs (cozy peaceful forest & fish!)
  { id: 'npc_ranger_phupha', nameTh: 'พี่ภูผาเจ้าหน้าที่ป่าไม้', titleTh: 'ผู้ดูแลเส้นทางน้ำตกผาหลวง', zone: 'waterfall', x: -8, z: 16, outfitColor: '#15803d', sinhColor: '#365314', greetingKm: 'ยินดีต้อนรับสู่น้ำตกผาหลวงเจ้า! น้ำใสมีปลาแหวกว่ายและศาลผูกผ้าเจ็ดสีศักดิ์สิทธิ์ ขึ้นบันไดหินชมวิวแต่ละชั้นได้เลยเน้อ', favoriteCategory: 'amulet', questId: 'q_waterfall_offerings' },
  { id: 'npc_traveler_mai', nameTh: 'นักเดินทางไหมฟ้า', titleTh: 'ช่างภาพหลงทาง', zone: 'waterfall', x: 12, z: -2, outfitColor: '#0284c7', sinhColor: '#1e293b', greetingKm: 'ช่วยด้วยเจ้า! ฉันทำ "กล้องฟิล์มโบราณสายซิ่นสีแดงทอง" (ตัวกล้องเงิน-ดำ มีสายผ้าซิ่นสีแดงขลิบทอง) หล่นแถวทางแยกโขดหินใกล้น้ำตก ช่วยเก็บมาคืนทีนะ ขอบใจ๋หลายๆ!', favoriteCategory: 'postcard', questId: 'q_waterfall_lost' },

  // Mountain NPCs
  { id: 'npc_mountain_guide', nameTh: 'พี่คำปัน (ชาวดอยนำทาง)', titleTh: 'ผู้รู้ทางถ้ำสมุนไพรดอยผาคำ', zone: 'mountain', x: -4, z: 18, outfitColor: '#0f766e', sinhColor: '#78350f', greetingKm: 'สวัสดีเจ้า! เฮาเปิดทางเข้า "ถ้ำผาคำ" หื้อแล้วนะ เดินเข้าไปเก็บ "บัวหิมะถ้ำผาคำ" ในถ้ำเพียงรอบเดียวได้เลย บ่ต้องรดน้ำเลยเจ้า!', favoriteCategory: 'herb', questId: 'q_mountain_herbs' },
  { id: 'npc_hill_shaman', nameTh: 'พ่อหมอเล่าซาง', titleTh: 'ปราชญ์ชนเผ่าบนดอย', zone: 'mountain', x: -14, z: 8, outfitColor: '#111827', sinhColor: '#dc2626', greetingKm: 'ยินดีต้อนรับสู่ดอยศักดิ์สิทธิ์เจ้า จงพูดความจริงเสมอเมื่อผ่านเมืองลับแลนะ', favoriteCategory: 'herb', questId: 'q_mountain_laplae', miniGameTrigger: 'brew_herbs' },
  { id: 'npc_mountain_monk', nameTh: 'พระธุดงค์ยอดดอย', titleTh: 'พระภิกษุประจำวัดยอดดอย', zone: 'mountain', x: 14, z: -27, outfitColor: '#d97706', sinhColor: '#92400e', greetingKm: 'สาธุโยม ขึ้นมาถึงวัดยอดดอยได้ด้วยความเพียร จงรักษาศีลและสัจจะไว้เสมอเถิด', favoriteCategory: 'amulet', isMonk: true },
  { id: 'npc_ancient_guardian', nameTh: 'ขุนศึกคำรณ (นักรบโบราณชุดเหนือแท้)', titleTh: 'ผู้พิทักษ์วัดยอดดอย', zone: 'mountain', x: 18, z: -21, outfitColor: '#b91c1c', sinhColor: '#1e293b', greetingKm: 'ฮ่าๆ! เจ้ากล้าขึ้นมาถึงลานวัดยอดดอยรึ จงรับดาบไม้มาประลองฝีมือกับข้านักรบโบราณล้านนาดูซิ!', favoriteCategory: 'amulet', questId: 'q_mountain_warrior', miniGameTrigger: 'warrior_duel' },

  // Old Town NPCs
  { id: 'npc_guild_master', nameTh: 'ท่านขุนกานต์', titleTh: 'นายกสมาคมเมืองเก่า', zone: 'oldtown', x: -6, z: -2, outfitColor: '#78350f', sinhColor: '#1e293b', greetingKm: 'ตึกแถวเก่ามีตู้เซฟโบราณ วิทยุชุมชน และห้างหรูเวียงเหนือพลาซ่าด้านหลังโน้นเดินเข้าไปช็อปได้เลยนา', favoriteCategory: 'gift', questId: 'q_oldtown_safe', miniGameTrigger: 'crack_safe' },
  { id: 'npc_oldtown_recruiter', nameTh: 'นายหน้าจัดหางานเมืองเก่า (คุณวิภา)', titleTh: 'ศูนย์จัดหางานตึกแถว', zone: 'oldtown', x: 6, z: -2, outfitColor: '#7c3aed', sinhColor: '#1e293b', greetingKm: 'อยากเปลี่ยนอาชีพในเวียงเหนือใช่ไหมเจ้า? เลือกอาชีพใหม่ที่ต้องการกับนายหน้าตรงนี้ได้เลย!', favoriteCategory: 'gift', isRecruiter: true },
  { id: 'npc_radio_artisan', nameTh: 'ช่างต้อมวิทยุโบราณ', titleTh: 'ช่างซ่อมประจำหอนาฬิกา', zone: 'oldtown', x: 10, z: 6, outfitColor: '#0369a1', sinhColor: '#334155', greetingKm: 'ช่วยซ่อมคลื่นวิทยุสื่อสารชุมชนด้วยกันนะครับ!', favoriteCategory: 'tool', questId: 'q_oldtown_radio', miniGameTrigger: 'repair_radio' },

  // Night Market Singer & MC
  { id: 'npc_night_mc', nameTh: 'โฆษกหนุ่มงานถนนคนเดิน', titleTh: 'พิธีกรเวทีถนนคนเดิน', zone: 'night_market', x: -3, z: 5, outfitColor: '#be185d', sinhColor: '#4c1d95', greetingKm: 'คืนนี้มีเวทีนักร้องเพลงเหนือสดๆ แถมเปิดรับสมัครนักร้องชิงรางวัลด้วยเน้อ ลองไปสมัครหน้าเวทีเลย!', favoriteCategory: 'food', miniGameTrigger: 'rhythm_salo_sueng' },
  { id: 'npc_night_singer', nameTh: 'น้องเอื้อย (นักร้องเพลงเหนือ & กรรมการรับสมัคร)', titleTh: 'นักร้องประจำเวทีถนนคนเดิน', zone: 'night_market', x: 0, z: -13.7, outfitColor: '#db2777', sinhColor: '#fbbf24', greetingKm: 'สวัสดีเจ้า! สนใจขึ้นเวทีออดิชั่นเป็นนักร้องเวียงเหนือไหมเจ้า ร้องจบรับค่าตัวทันทีเลยนา!', favoriteCategory: 'food', miniGameTrigger: 'singer_audition' },

  // Homestay Host, Barista & Resort Guest
  { id: 'npc_homestay_aunt', nameTh: 'ป้าอุ่นเรือนโฮมสเตย์', titleTh: 'เจ้าของรีสอร์ทกระท่อมไม้และคาเฟ่ ๒ ชั้น', zone: 'homestay', x: -4, z: 4, outfitColor: '#047857', sinhColor: '#713f12', greetingKm: 'ยินดีต้อนรับสู่รีสอร์ทโฮมสเตย์เจ้า! ก่อนทำสำรับขันโตกต้อนรับแขก อย่าลืมไปซื้อวัตถุดิบจริงจากตลาด (ข้าวเหนียว พริกหนุ่ม มะเขือส้ม) มาให้ครบก่อนเน้อ!', favoriteCategory: 'gift', questId: 'q_homestay_host', miniGameTrigger: 'arrange_khantoke' },
  { id: 'npc_homestay_barista', nameTh: 'อ้ายต้น (บาริสต้าคาเฟ่ ๒ ชั้น)', titleTh: 'บาริสต้าดริปกาแฟดอย', zone: 'homestay', x: -11.4, z: 7.8, outfitColor: '#78350f', sinhColor: '#064e3b', greetingKm: 'กาแฟดริปอาราบิก้าคั่วกลางหอมๆ ขึ้นชั้น ๒ ไปชมวิวหุบเขาได้เลยครับ!', favoriteCategory: 'gift', miniGameTrigger: 'rhythm_salo_sueng' },
  { id: 'npc_homestay_guest', nameTh: 'คุณนิภา (แขกพักผ่อนบ่อน้ำพุร้อน)', titleTh: 'นักท่องเที่ยวชมทะเลหมอก', zone: 'homestay', x: 10.5, z: -11.5, outfitColor: '#e11d48', sinhColor: '#1e3a8a', greetingKm: 'อากาศบนนี้สดชื่นมากเลยค่ะ แช่บ่อน้ำพุร้อนแล้วจิบชามันฟินที่สุดเลย!', favoriteCategory: 'food' },
  { id: 'npc_homestay_guest2', nameTh: 'คุณบอมบ์ (นักท่องเที่ยวสายกาแฟ)', titleTh: 'แขกเข้าพักโฮมสเตย์', zone: 'homestay', x: -6.5, z: 9.5, outfitColor: '#0284c7', sinhColor: '#334155', greetingKm: 'คาเฟ่ที่นี่เข้าออกง่าย วิวสวย แถมกระท่อมไม้พักสบายมากๆ เลยครับ!', favoriteCategory: 'food' },

  // Convenience Store Cashier (Village)
  { id: 'npc_conv_cashier', nameTh: 'น้องเมย์ (แคชเชียร์สะดวกซื้อ)', titleTh: 'พนักงานเวียงเหนือมาร์ท ๒๔ ชม.', zone: 'village', x: -16.8, z: 22.8, outfitColor: '#059669', sinhColor: '#f8fafc', greetingKm: 'สวัสดีเจ้า! เวียงเหนือมาร์ทขยายร้านใหม่กว้างขวาง เดินหยิบขนม น้ำเย็น ของใช้ หรือมาคิดเงินกับเมย์ได้เลยนะคะ!', favoriteCategory: 'food', stallId: 'vl_convenience' },

  // Bike & Boat Rental Shop Clerk (Village Riverside)
  { id: 'npc_bike_clerk', nameTh: 'ลุงสมพงษ์ (ร้านเช่าจักรยาน & เรือ)', titleTh: 'เจ้าของร้านเช่าจักรยาน ๒๔ ชม. & เรือพาย', zone: 'village', x: -10.5, z: 8.5, outfitColor: '#0e7490', sinhColor: '#1e293b', greetingKm: 'จักรยานเช่าเปิด ๒๔ ชม. แต่เรือพายเปิด 06:00–20:00 น. เน้อ! ก่อนปล่อยเช่าอย่าลืมเติมลมยางเช็กเบรก และล้างโคลนถ้าขี่เลอะมานา!', favoriteCategory: 'gift' },

  // Luxury Mall Salespeople (Oldtown Grand Plaza)
  { id: 'npc_mall_alice', nameTh: 'มาดามอลิซ (บูติกแฟชั่นหรู)', titleTh: 'พนักงานขายโซนแฟชั่นห้างหรู', zone: 'oldtown', x: -11.5, z: -29.5, outfitColor: '#be185d', sinhColor: '#1e1b4b', greetingKm: 'ยินดีต้อนรับสู่บูติกแฟชั่นหรูเวียงเหนือพลาซ่าค่ะ! ลองเลือกวูล์ฟคัท ชุดผ้าไหม และแว่นวินเทจระดับพรีเมียมได้เลยนะคะ', favoriteCategory: 'textile', stallId: 'ot_mall_fashion' },
  { id: 'npc_mall_chef', nameTh: 'เชฟภัทร (ภัตตาคารขันโตกหลวง)', titleTh: 'เชฟใหญ่ประจำห้างหรู', zone: 'oldtown', x: 0, z: -32.0, outfitColor: '#f8fafc', sinhColor: '#78350f', greetingKm: 'ขอเชิญชิมขันโตกหลวง ข้าวซอย และลาบคั่วสูตรเชฟในภัตตาคารหรูประจำห้างครับ!', favoriteCategory: 'food', stallId: 'ot_mall_restaurant' },
  { id: 'npc_mall_pakin', nameTh: 'คุณภาคิน (ไลฟ์สไตล์หรู)', titleTh: 'ที่ปรึกษาของแต่งบ้านพรีเมียม', zone: 'oldtown', x: 11.5, z: -29.5, outfitColor: '#4c1d95', sinhColor: '#0f172a', greetingKm: 'เครื่องเงิน กาแฟดอย และของฝากสุดหรู พร้อมบริการห่อของขวัญในห้างหรูเวียงเหนือพลาซ่าครับ!', favoriteCategory: 'gift', stallId: 'ot_mall_lifestyle' },

  // Flower Garden Botanist
  { id: 'npc_garden_keeper', nameTh: 'แม่บัวแก้ว (ผู้ดูแลสวนดอกไม้)', titleTh: 'นักพฤกษศาสตร์สวนดอกไม้เวียงเหนือ', zone: 'flower_garden', x: 6.5, z: 4.5, outfitColor: '#db2777', sinhColor: '#065f46', greetingKm: 'ยินดีต้อนรับสู่สวนดอกไม้เวียงเหนือเจ้า! เดินไปถ่ายรูปเช็กอินที่ซุ้มกุหลาบหรือศาลาไม้สักกลางสระบัวได้เลยนา!', favoriteCategory: 'herb' },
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
    id: 'q_homestay_host',
    titleTh: 'ซื้อวัตถุดิบจากตลาดมาจัดจานขันโตกโฮมสเตย์',
    descriptionTh: 'ต้องแวะซื้อวัตถุดิบจริงจากตลาด (ข้าวเหนียวเขี้ยวงู, พริกหนุ่มสด, มะเขือส้มดอย) ให้ครบก่อน จึงจะจัดสำรับต้อนรับแขกได้!',
    zone: 'homestay',
    rewardBaht: 520,
    rewardItemId: 'food_doi_coffee',
    loreEntryId: 'lore_homestay_valley',
    stepsTh: ['ซื้อข้าวเหนียวเขี้ยวงู พริกหนุ่มสด และมะเขือส้มดอย จากตลาดกาดเช้า/ถนนคนเดิน', 'กลับมาจัดสำรับขันโตกกับป้าอุ่นเรือนที่โฮมสเตย์'],
    requiredItems: ['ing_sticky_rice', 'ing_prik_num', 'ing_tomato_doi'],
    requiredActivities: ['minigame_arrange_khantoke'],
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

// Simplified Northern Lanna Railway Network — 3 Clean Travel Hub Names!
export const TRAIN_STATIONS: Record<ZoneId, TrainStationDef> = {
  village: {
    zoneId: 'village',
    stationNameTh: 'สถานีเวียงเก่า',
    shortNameTh: 'เวียงเก่า',
    platformX: 0,
    platformZ: 31,
    trackAxis: 'x',
    trackOffset: 35.5,
    rotY: Math.PI,
    lineColorHex: '#dc2626',
    fareBaht: 0,
    descriptionTh: 'ชุมทางเมืองเก่าและหมู่บ้านล้านนา เชื่อมวัดพื้นทอง ตึกแถวเก่า และห้างหรูเวียงเหนือ',
  },
  oldtown: {
    zoneId: 'oldtown',
    stationNameTh: 'สถานีเวียงเก่า',
    shortNameTh: 'เวียงเก่า',
    platformX: 0,
    platformZ: 31,
    trackAxis: 'x',
    trackOffset: 35.5,
    rotY: Math.PI,
    lineColorHex: '#dc2626',
    fareBaht: 15,
    descriptionTh: 'จุดจอดฝั่งย่านตึกแถวเก่า ห้องสมุด โรงน้ำชา ร้านกล้องฟิล์ม หอดูดาว และห้างหรู',
  },
  homestay: {
    zoneId: 'homestay',
    stationNameTh: 'สถานีโฮมสเตย์ริมน้ำ',
    shortNameTh: 'โฮมสเตย์ริมน้ำ',
    platformX: 0,
    platformZ: 29,
    trackAxis: 'x',
    trackOffset: 33.5,
    rotY: Math.PI,
    lineColorHex: '#0d9488',
    fareBaht: 20,
    descriptionTh: 'ชุมทางโฮมสเตย์ริมน้ำ ใกล้ร้านเช่าจักรยาน-เรือพาย สวนดอกไม้ และบ่อน้ำพุร้อน',
  },
  morning_market: {
    zoneId: 'morning_market',
    stationNameTh: 'สถานีโฮมสเตย์ริมน้ำ',
    shortNameTh: 'โฮมสเตย์ริมน้ำ',
    platformX: 0,
    platformZ: 30,
    trackAxis: 'x',
    trackOffset: 34.5,
    rotY: Math.PI,
    lineColorHex: '#0d9488',
    fareBaht: 15,
    descriptionTh: 'จุดจอดสายกาดเช้ากลางหมอก (04:00–08:30 น.) ข้างลำน้ำและเรือนแพ',
  },
  night_market: {
    zoneId: 'night_market',
    stationNameTh: 'สถานีโฮมสเตย์ริมน้ำ',
    shortNameTh: 'โฮมสเตย์ริมน้ำ',
    platformX: 0,
    platformZ: 31,
    trackAxis: 'x',
    trackOffset: 35.5,
    rotY: Math.PI,
    lineColorHex: '#0d9488',
    fareBaht: 20,
    descriptionTh: 'จุดจอดสายถนนคนเดินยามค่ำ (15:00–21:30 น.) โคมยี่เป็งและเวทีดนตรีสด',
  },
  mountain: {
    zoneId: 'mountain',
    stationNameTh: 'สถานีดอยหมอก',
    shortNameTh: 'ดอยหมอก',
    platformX: 6,
    platformZ: 30,
    trackAxis: 'x',
    trackOffset: 34.5,
    rotY: Math.PI,
    lineColorHex: '#059669',
    fareBaht: 30,
    descriptionTh: 'สถานีบนยอดดอยทะเลหมอก ใกล้วัดยอดดอย ถ้ำผาคำ และลานขุนศึกคำรณ (ปิดเมื่อฝนตก)',
  },
  waterfall: {
    zoneId: 'waterfall',
    stationNameTh: 'สถานีดอยหมอก',
    shortNameTh: 'ดอยหมอก',
    platformX: 11.5,
    platformZ: 28,
    trackAxis: 'x',
    trackOffset: 32.5,
    rotY: Math.PI,
    lineColorHex: '#059669',
    fareBaht: 25,
    descriptionTh: 'จุดจอดทางเข้าน้ำตกผาหลวง ๓ ชั้นและสะพานไม้ชมปลา (ปิดเมื่อฝนตก)',
  },
  flower_garden: {
    zoneId: 'flower_garden',
    stationNameTh: 'สถานีโฮมสเตย์ริมน้ำ',
    shortNameTh: 'โฮมสเตย์ริมน้ำ',
    platformX: 0,
    platformZ: 30,
    trackAxis: 'x',
    trackOffset: 34.5,
    rotY: Math.PI,
    lineColorHex: '#0d9488',
    fareBaht: 20,
    descriptionTh: 'จุดจอดฝั่งสวนดอกไม้เมืองหนาว เชื่อมตรงสู่โฮมสเตย์กลางหุบเขา',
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
    stationNameTh: 'สถานีเวียงเก่า',
    subtitleTh: 'หมู่บ้าน • วัดพื้นทอง • ตึกแถวเก่า • หอดูดาว • ห้างหรู',
    accentHex: '#dc2626',
    primaryZone: 'village',
    servedZones: ['village', 'oldtown'],
  },
  {
    hubId: 'hub_riverside',
    stationNameTh: 'สถานีโฮมสเตย์ริมน้ำ',
    subtitleTh: 'โฮมสเตย์ • เช่าจักรยาน/เรือ • สวนดอกไม้ • กาดเช้า • ถนนคนเดิน',
    accentHex: '#0d9488',
    primaryZone: 'homestay',
    servedZones: ['homestay', 'morning_market', 'night_market', 'flower_garden'],
  },
  {
    hubId: 'hub_mistpeak',
    stationNameTh: 'สถานีดอยหมอก',
    subtitleTh: 'ดอยศักดิ์สิทธิ์ • วัดยอดดอย • ถ้ำผาคำ • น้ำตกผาหลวง',
    accentHex: '#059669',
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
    titleTh: '๑. โซนเวียงเก่า (Historic City)',
    subtitleTh: 'วัดพื้นทอง ตึกแถว ห้างหรู หอดูดาว ร้านสะดวกซื้อ และโชว์รูมเสี่ยชัย',
    accentHex: '#d97706',
    zones: ['village', 'oldtown'],
  },
  {
    id: 'riverside_market',
    titleTh: '๒. โซนริมน้ำ-ตลาด (Riverside & Market)',
    subtitleTh: 'เรือนแพริมน้ำ กาดเช้าหมูปิ้งเตาถ่าน ถนนคนเดิน และสถานีรถไฟ',
    accentHex: '#0284c7',
    zones: ['morning_market', 'night_market'],
  },
  {
    id: 'mountain_waterfall',
    titleTh: '๓. โซนดอย-น้ำตก (Mountain & Waterfall)',
    subtitleTh: 'น้ำตก ๓ ชั้นมีปลา สวนดอกไม้ นาขั้นบันได และโฮมสเตย์จักรยานเช่า',
    accentHex: '#16a34a',
    zones: ['homestay', 'waterfall', 'flower_garden', 'mountain'],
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
  { id: 'temple', labelTh: 'วัดเวียงเหนือพื้นทอง', zone: 'village', hintTh: 'ถ่ายภาพหน้าอุโบสถทองคำในหมู่บ้าน', x: 0, z: -26, radius: 18 },
  { id: 'floating_house', labelTh: 'เรือนแพริมน้ำกาดเช้า', zone: 'morning_market', hintTh: 'ถ่ายภาพเรือนแพกลางสระริมตลาดกาดเช้า', x: 24, z: 2, radius: 22 },
  { id: 'observatory', labelTh: 'หอดูดาวเวียงเหนือ', zone: 'oldtown', hintTh: 'ถ่ายภาพหอดูดาวฝั่งขวาเมืองเก่า (แนะนำคืนจันทร์เต็มดวง!)', x: 24, z: 4, radius: 18 },
  { id: 'rice_terraces', labelTh: 'นาขั้นบันไดและสวนดอย', zone: 'mountain', hintTh: 'ถ่ายภาพวิวทุ่งนาและยอดดอยเหนือทะเลหมอก', x: 0, z: -4, radius: 26 },
  { id: 'waterfall', labelTh: 'น้ำตกผาหลวง ๓ ชั้น', zone: 'waterfall', hintTh: 'ถ่ายภาพหน้าน้ำตกและสะพานไม้ชมปลา', x: 0, z: -8, radius: 22 },
  { id: 'market', labelTh: 'ซุ้มข้าวเหนียวหมูปิ้ง & ตลาด', zone: 'morning_market', hintTh: 'ถ่ายภาพบรรยากาศกาดเช้าหรือถนนคนเดิน', x: -6, z: 2, radius: 20 },
  { id: 'homestay', labelTh: 'โฮมสเตย์ & จักรยานริมหุบเขา', zone: 'homestay', hintTh: 'ถ่ายภาพหน้าโฮมสเตย์และคาเฟ่กลางหุบเขา', x: -4, z: 6, radius: 22 },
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

