import { CatalogItem, HeldItemVisual, ItemCategory } from './types';

// Curated signature Northern Thai / Lanna items with authentic Thai names
const CURATED_ITEMS: CatalogItem[] = [
  // Foods (อาหารเหนือ & ขนมพื้นเมือง)
  { id: 'food_khantoke_royal', nameTh: 'ชุดขันโตกหลวงล้านนา', category: 'food', price: 240, energyRestore: 75, affinityBonus: 18, heldVisual: 'khantoke', descriptionTh: 'สำรับขันโตกครบเครื่อง แกงฮังเล แคบหมู น้ำพริกหนุ่ม ข้าวเหนียวอุ่นๆ', rarity: 'rare' },
  { id: 'food_nam_prik_num', nameTh: 'น้ำพริกหนุ่มแคบหมู', category: 'food', price: 65, energyRestore: 35, affinityBonus: 10, heldVisual: 'mortar', descriptionTh: 'พริกหนุ่มย่างเตาถ่านตำจนหอม ทานคู่แคบหมูกรอบ', rarity: 'common' },
  { id: 'food_nam_prik_ong', nameTh: 'น้ำพริกอ่องหมูสับ', category: 'food', price: 70, energyRestore: 38, affinityBonus: 10, heldVisual: 'mortar', descriptionTh: 'มะเขือเทศดอยเคี่ยวกับพริกแกงเมืองรสกลมกล่อม', rarity: 'common' },
  { id: 'food_khao_soi_kai', nameTh: 'ข้าวซอยไก่น่องโต', category: 'food', price: 85, energyRestore: 45, affinityBonus: 12, heldVisual: 'bowl_khaosoi', descriptionTh: 'เส้นข้าวซอยนุ่มกับน้ำแกงกะทิเข้มข้นและหมี่กรอบ', rarity: 'common' },
  { id: 'food_khanom_jeen_nam_ngiao', nameTh: 'ขนมจีนน้ำเงี้ยวดอกงิ้ว', category: 'food', price: 75, energyRestore: 40, affinityBonus: 11, heldVisual: 'bowl_khaosoi', descriptionTh: 'น้ำเงี้ยวกระดูกหมูเปื่อยโรยดอกงิ้วอบแห้งสูตรเชียงราย', rarity: 'common' },
  { id: 'food_sai_ua', nameTh: 'ไส้อั่วสมุนไพรย่าง', category: 'food', price: 90, energyRestore: 42, affinityBonus: 12, heldVisual: 'bamboo_rice', descriptionTh: 'ไส้อั่วหอมตะไคร้ ใบมะกรูด และขมิ้นชันเมืองเหนือ', rarity: 'common' },
  { id: 'food_laab_khua', nameTh: 'ลาบคั่วเมืองเหนือ', category: 'food', price: 95, energyRestore: 48, affinityBonus: 13, heldVisual: 'bowl_khaosoi', descriptionTh: 'ลาบหมูคั่วเครื่องเทศมะแขว่นหอมฟุ้ง', rarity: 'common' },
  { id: 'food_laab_dib', nameTh: 'ลาบดิบโบราณ', category: 'food', price: 95, energyRestore: 44, affinityBonus: 12, heldVisual: 'bowl_khaosoi', descriptionTh: 'ลาบสูตรดั้งเดิมตามแบบฉบับสล่าล้านนา', rarity: 'common' },
  { id: 'food_khao_soi_tat', nameTh: 'ข้าวซอยตัดน้ำอ้อย', category: 'food', price: 45, energyRestore: 22, affinityBonus: 9, heldVisual: 'snack_drink', descriptionTh: 'ขนมหวานกรุบกรอบเคลือบน้ำอ้อยเคี่ยว', rarity: 'common' },
  { id: 'food_khao_puk_nga', nameTh: 'ข้าวปุกงาดำปิ้ง', category: 'food', price: 40, energyRestore: 25, affinityBonus: 10, heldVisual: 'bamboo_rice', descriptionTh: 'ข้าวเหนียวดำตำงาขี้ม่อนย่างหอมนุ่มละลายในปาก', rarity: 'common' },
  { id: 'food_khao_tan', nameTh: 'ข้าวแต๋นน้ำแตงโม', category: 'food', price: 50, energyRestore: 24, affinityBonus: 9, heldVisual: 'snack_drink', descriptionTh: 'ข้าวพองกรอบราดน้ำตาลอ้อยหอมหวาน', rarity: 'common' },
  { id: 'food_khanom_jok', nameTh: 'ขนมจ๊อก (ขนมเทียนเมือง)', category: 'food', price: 35, energyRestore: 20, affinityBonus: 8, heldVisual: 'bamboo_rice', descriptionTh: 'ไส้มะพร้าวเคี่ยวหวานห่อใบตองตึง', rarity: 'common' },
  { id: 'food_nam_taohu', nameTh: 'น้ำเต้าหู้ปาท่องโก๋อุ่นๆ', category: 'food', price: 35, energyRestore: 26, affinityBonus: 8, heldVisual: 'coffee_tray', descriptionTh: 'มื้อเช้าสุดคลาสสิกคู่กาดเช้ากลางสายหมอก', rarity: 'common' },
  { id: 'food_jok_moo', nameTh: 'โจ๊กหมูสับไข่ลวกกาดเช้า', category: 'food', price: 55, energyRestore: 36, affinityBonus: 9, heldVisual: 'bowl_khaosoi', descriptionTh: 'โจ๊กร้อนๆ โรยขิงซอยแก้หนาว', rarity: 'common' },
  { id: 'food_moo_ping_sticky', nameTh: 'ข้าวเหนียวหมูปิ้งโบราณ', category: 'food', price: 45, energyRestore: 34, affinityBonus: 9, heldVisual: 'bamboo_rice', descriptionTh: 'หมูปิ้งฉ่ำๆ กับข้าวเหนียวเขี้ยวงูร้อนในกระติ๊บ', rarity: 'common' },
  { id: 'food_salapao_doi', nameTh: 'ซาลาเปาไส้หมูแดงดอย', category: 'food', price: 35, energyRestore: 24, affinityBonus: 8, heldVisual: 'bamboo_rice', descriptionTh: 'แป้งนุ่มฟูไส้แน่น นึ่งบนซึ้งไม้ไผ่', rarity: 'common' },
  { id: 'food_doi_coffee', nameTh: 'กาแฟดริปอาราบิก้าดอยช้าง', category: 'food', price: 80, energyRestore: 45, affinityBonus: 14, heldVisual: 'coffee_tray', descriptionTh: 'กาแฟคั่วกลางหอมกลิ่นดอกส้มและช็อกโกแลต', rarity: 'rare' },
  { id: 'food_strawberry_fresh', nameTh: 'สตรอว์เบอร์รีดอยสดฉ่ำ', category: 'food', price: 70, energyRestore: 30, affinityBonus: 12, heldVisual: 'herbs', descriptionTh: 'ผลไม้เมืองหนาวสีแดงสดจากไร่ขั้นบันได', rarity: 'common' },
  { id: 'food_khao_kaeng', nameTh: 'ข้าวแกงเมืองอิ่มคุ้ม', category: 'food', price: 60, energyRestore: 42, affinityBonus: 8, heldVisual: 'bowl_khaosoi', descriptionTh: 'ข้าวสวยร้อนๆ ราดแกงฮังเลและผัดผักเชียงดา', rarity: 'common' },
  { id: 'food_nam_samunprai', nameTh: 'น้ำเก๊กฮวยและอัญชันน้ำผึ้ง', category: 'food', price: 30, energyRestore: 22, affinityBonus: 7, heldVisual: 'snack_drink', descriptionTh: 'เครื่องดื่มสมุนไพรเย็นชื่นใจ', rarity: 'common' },

  // Convenience Store Items (สินค้าร้านสะดวกซื้อ ๒๔ ชม.)
  { id: 'conv_instant_cup', nameTh: 'บะหมี่กึ่งสำเร็จรูปรสข้าวซอย', category: 'food', price: 25, energyRestore: 28, affinityBonus: 6, heldVisual: 'bowl_khaosoi', descriptionTh: 'บะหมี่ถ้วยร้อนพร้อมทานในร้านสะดวกซื้อ ๒๔ ชั่วโมง', rarity: 'common' },
  { id: 'conv_onigiri_larb', nameTh: 'ข้าวปั้นลาบคั่วพร้อมทาน', category: 'food', price: 35, energyRestore: 30, affinityBonus: 7, heldVisual: 'snack_drink', descriptionTh: 'ข้าวเหนียวห่อสาหร่ายสอดไส้ลาบคั่วเมืองเหนือ', rarity: 'common' },
  { id: 'conv_soda_lychee', nameTh: 'น้ำลิ้นจี่โซดาแช่เย็น', category: 'food', price: 22, energyRestore: 20, affinityBonus: 7, heldVisual: 'snack_drink', descriptionTh: 'เครื่องดื่มซ่ากลิ่นลิ้นจี่เชียงใหม่ดับกระหาย', rarity: 'common' },
  { id: 'conv_tea_bottled', nameTh: 'ชาอู่หลงดอยแช่เย็นพร้อมดื่ม', category: 'food', price: 28, energyRestore: 22, affinityBonus: 8, heldVisual: 'snack_drink', descriptionTh: 'ชาเขียวและอู่หลงขวดแช่เย็นจากไร่ชาบนดอย', rarity: 'common' },
  { id: 'conv_milk_carton', nameTh: 'นมอุ่นรสน้ำผึ้งลำไย', category: 'food', price: 24, energyRestore: 24, affinityBonus: 8, heldVisual: 'snack_drink', descriptionTh: 'นมกล่องโคเนื้อล้านนาผสมน้ำผึ้งดอกลำไย', rarity: 'common' },
  { id: 'conv_snack_chips', nameTh: 'แคบหมูอบกรอบซองสะดวกซื้อ', category: 'food', price: 30, energyRestore: 22, affinityBonus: 9, heldVisual: 'snack_drink', descriptionTh: 'ขนมกรุบกรอบบรรจุซองพกพาง่ายไว้เดินดอย', rarity: 'common' },
  { id: 'conv_herbal_balm', nameTh: 'ยาหม่องไพลสดพกพา', category: 'herb', price: 45, energyRestore: 25, affinityBonus: 10, heldVisual: 'herbs', descriptionTh: 'บรรเทาอาการเมื่อยล้าจากการเดินขึ้นดอยและน้ำตก', rarity: 'common' },
  { id: 'conv_raincoat', nameTh: 'เสื้อกันฝนพกพาล้านนามาร์ท', category: 'tool', price: 55, heldVisual: 'woven_cloth', descriptionTh: 'ชุดกันฝนสีสดใสสำหรับเดินทางช่วงหน้าฝน', rarity: 'common' },

  // Ingredients & Herbs
  { id: 'ing_prik_num', nameTh: 'พริกหนุ่มสด', category: 'ingredient', price: 20, descriptionTh: 'พริกสีเขียวอ่อนสดจากสวนผักกาดเช้า', rarity: 'common' },
  { id: 'ing_garlic_lamphun', nameTh: 'กระเทียมโทนลำพูน', category: 'ingredient', price: 25, descriptionTh: 'กระเทียมกลีบใหญ่กลิ่นฉุนหอม', rarity: 'common' },
  { id: 'ing_shallot', nameTh: 'หอมแดงเมือง', category: 'ingredient', price: 20, descriptionTh: 'หอมแดงหัวโตสำหรับตำเครื่องแกง', rarity: 'common' },
  { id: 'ing_kapi', nameTh: 'กะปิเคยแท้', category: 'ingredient', price: 30, descriptionTh: 'กะปิหอมสำหรับปรุงรสเข้มข้น', rarity: 'common' },
  { id: 'ing_tomato_doi', nameTh: 'มะเขือส้มดอย (มะเขือเทศเครือ)', category: 'ingredient', price: 25, descriptionTh: 'มะเขือส้มลูกเล็กเปรี้ยวอมหวานสำหรับน้ำพริกอ่อง', rarity: 'common' },
  { id: 'ing_sticky_rice', nameTh: 'ข้าวเหนียวเขี้ยวงูเชียงราย', category: 'ingredient', price: 45, descriptionTh: 'ข้าวเหนียวเมล็ดเรียวยาวนุ่มหอม', rarity: 'common' },
  { id: 'ing_curry_paste', nameTh: 'พริกแกงเมืองตำมือ', category: 'ingredient', price: 40, descriptionTh: 'พริกแกงผสมข่า ตะไคร้ และมะแขว่น', rarity: 'common' },
  { id: 'herb_chiang_da', nameTh: 'ยอดผักเชียงดาป่า', category: 'herb', price: 60, energyRestore: 15, heldVisual: 'herbs', descriptionTh: 'ราชินีผักพื้นบ้านล้านนา บำรุงร่างกาย', rarity: 'common' },
  { id: 'herb_cave_lotus', nameTh: 'บัวหิมะถ้ำผาคำ', category: 'herb', price: 320, energyRestore: 60, affinityBonus: 22, heldVisual: 'herbs', descriptionTh: 'สมุนไพรหายากในถ้ำลึกบนยอดดอย ใช้ปรุงยาโอสถทิพย์', rarity: 'legendary' },
  { id: 'herb_euang_phung', nameTh: 'ดอกเอื้องผึ้งป่า', category: 'herb', price: 140, affinityBonus: 16, heldVisual: 'herbs', descriptionTh: 'กล้วยไม้ป่าสีเหลืองทองกลิ่นหอมเย็น', rarity: 'rare' },

  // Amulets, Offerings & Relics
  { id: 'amulet_malai', nameTh: 'พวงมาลัยดอกมะลิวันพระ', category: 'amulet', price: 40, affinityBonus: 14, heldVisual: 'incense', descriptionTh: 'มาลัยร้อยประณีตสำหรับไหว้พระและศาลเจ้าที่', rarity: 'common' },
  { id: 'amulet_incense_sacred', nameTh: 'ชุดธูปเทียนบูชาป่า', category: 'amulet', price: 55, heldVisual: 'incense', descriptionTh: 'ใช้จุดขอขมาสิ่งศักดิ์สิทธิ์และป้องกันผีป่า', rarity: 'common' },
  { id: 'amulet_pillar_charm', nameTh: 'เครื่องรางเสาเอกล้านนา', category: 'amulet', price: 500, affinityBonus: 30, heldVisual: 'amulet', descriptionTh: 'เครื่องรางโบราณที่ซ่อนไว้ใต้เสาเอกเรือนเก่า', rarity: 'legendary' },
  { id: 'amulet_spirit_sword', nameTh: 'ดาบสลี๋กัญไชยโบราณ', category: 'amulet', price: 950, heldVisual: 'sword', descriptionTh: 'ดาบศักดิ์สิทธิ์แห่งนักรบวิญญาณโบราณบนดอยหลวง', rarity: 'legendary' },
  { id: 'amulet_money_tree', nameTh: 'ต้นเงินงานปอยหลวง', category: 'amulet', price: 180, heldVisual: 'money_tree', descriptionTh: 'พุ่มกฐินและต้นเงินประดับธนบัตรและตุงกระดาษสี', rarity: 'rare' },
  { id: 'amulet_yipeng_lantern', nameTh: 'โคมยี่เป็งทองคำ', category: 'amulet', price: 120, affinityBonus: 18, heldVisual: 'lantern', descriptionTh: 'โคมกระดาษสาเรืองแสงสำหรับลอยขอพรยามค่ำคืน', rarity: 'rare' },

  // Textiles & Tools
  { id: 'textile_tin_jok', nameTh: 'ผ้าซิ่นตีนจกแม่แจ่มแท้', category: 'textile', price: 380, affinityBonus: 25, heldVisual: 'woven_cloth', descriptionTh: 'ผ้าทอมือลวดลายล้านนาวิจิตรบรรจง', rarity: 'rare' },
  { id: 'textile_tung_sam_hang', nameTh: 'ตุงสามหางสีทองมงคล', category: 'textile', price: 150, affinityBonus: 15, heldVisual: 'woven_cloth', descriptionTh: 'ตุงประดับงานบุญประเพณีล้านนา', rarity: 'common' },
  { id: 'tool_fish_bucket', nameTh: 'ถังตักปลาและไข่ปลา', category: 'tool', price: 90, heldVisual: 'fish_bucket', descriptionTh: 'ใช้จับปลาในบ่อหมู่บ้านหรือตักไข่ปลางานถนนคนเดิน', rarity: 'common' },
  { id: 'tool_mortar_stone', nameTh: 'ครกหินอ่างศิลาคู่สาก', category: 'tool', price: 160, heldVisual: 'mortar', descriptionTh: 'ครกคู่ใจสำหรับตำน้ำพริกหนุ่มและน้ำพริกอ่อง', rarity: 'common' },
  { id: 'tool_khantoke_teak', nameTh: 'ขันโตกไม้สักแกะสลัก', category: 'tool', price: 220, heldVisual: 'khantoke', descriptionTh: 'โตกไม้สักแท้ลงรักปิดทองสำหรับเสิร์ฟสำรับเหนือ', rarity: 'rare' },
  { id: 'postcard_uncle_doi', nameTh: 'โปสการ์ดสีน้ำภาพดอยสุเทพ', category: 'postcard', price: 65, affinityBonus: 15, heldVisual: 'postcard', descriptionTh: 'ภาพวาดมือโดยคุณลุงศิลปินแห่งกาดเช้า', rarity: 'common' },
  { id: 'gift_coffee_beans', nameTh: 'เมล็ดกาแฟคั่วหอมเมืองเหนือ', category: 'gift', price: 130, affinityBonus: 20, heldVisual: 'coffee_tray', descriptionTh: 'ของฝากยอดนิยมที่ชาวบ้านทุกคนชื่นชอบ', rarity: 'rare' },
  { id: 'quest_lost_camera', nameTh: 'กล้องฟิล์มโบราณสายซิ่นสีแดงทอง', category: 'tool', price: 0, heldVisual: 'lost_camera', descriptionTh: 'กล้องฟิล์มวินเทจตัวโลหะเงิน-ดำ คล้องสายผ้าซิ่นทอสีแดงขลิบทองของนักเดินทางไหมฟ้า', rarity: 'rare' },

  // Trophies (ของรางวัลที่ตั้งโชว์บนชั้นในบ้าน 2 ชั้นได้จริง)
  { id: 'trophy_waterfall_spirit', nameTh: 'พานบายศรีพิชิตน้ำตก', category: 'trophy', price: 0, displayableTrophy: true, descriptionTh: 'รางวัลแห่งความกล้าหาญจากการฝ่าดงผีป่าและบูชาศาลน้ำตก', rarity: 'legendary' },
  { id: 'trophy_mountain_warrior', nameTh: 'โล่เกียรติยศนักรบดอยหลวง', category: 'trophy', price: 0, displayableTrophy: true, descriptionTh: 'ถ้วยรางวัลจากการผ่านบททดสอบวิญญาณโบราณและเมืองลับแล', rarity: 'legendary' },
  { id: 'trophy_master_chef', nameTh: 'ขันโตกทองคำยอดฝีมือ', category: 'trophy', price: 0, displayableTrophy: true, descriptionTh: 'รางวัลชนะเลิศการปรุงอาหารเหนือและจัดขันโตก', rarity: 'legendary' },
  { id: 'trophy_weaver_queen', nameTh: 'กระสวยเงินช่างทอล้านนา', category: 'trophy', price: 0, displayableTrophy: true, descriptionTh: 'รางวัลจากการทอผ้าซิ่นลายโบราณครบชุด', rarity: 'legendary' },
  { id: 'trophy_rhythm_star', nameTh: 'สะล้อทองคำยอดศิลปิน', category: 'trophy', price: 0, displayableTrophy: true, descriptionTh: 'รางวัลชนะเลิศมินิเกมดนตรีพื้นเมืองล้านนา', rarity: 'legendary' },
  { id: 'trophy_oldtown_detective', nameTh: 'กุญแจทองไขปริศนาตึกแถว', category: 'trophy', price: 0, displayableTrophy: true, descriptionTh: 'รางวัลจากการไขตู้เซฟเก่าและกู้วิทยุชุมชนสำเร็จ', rarity: 'legendary' },
  { id: 'trophy_yipeng_crown', nameTh: 'โคมเพชรแห่งงานยี่เป็ง', category: 'trophy', price: 0, displayableTrophy: true, descriptionTh: 'ของที่ระลึกประจำฤดูกาลงานประเพณีลอยโคมล้านนา', rarity: 'legendary' },
  { id: 'trophy_temple_fair_bear', nameTh: 'ตุ๊กตาช้างน้อยงานวัด', category: 'trophy', price: 150, displayableTrophy: true, descriptionTh: 'ของรางวัลสุดน่ารักจากซุ้มสอยดาวและยิงลูกโป่งหน้าวัด', rarity: 'rare' },

  // Wardrobe Separate Pieces (เลือกแยกชิ้นอิสระ: ทรงผม, เสื้อ, กางเกง/กระโปรง/ผ้าซิ่น, รองเท้าและเครื่องประดับ)
  { id: 'hair_bun_lanna', nameTh: 'เกล้ามวยผมปิ่นปักดอกไม้ล้านนา', category: 'hair', price: 120, colorHex: '#241914', descriptionTh: 'ทรงผมเกล้ามวยประดับดอกกาสะลอง', rarity: 'common' },
  { id: 'hair_bob_cute', nameTh: 'ผมบ๊อบสั้นสุดน่ารัก', category: 'hair', price: 80, colorHex: '#3a261c', descriptionTh: 'ผมสั้นทรงกลมรับใบหน้า', rarity: 'common' },
  { id: 'hair_spiky_explorer', nameTh: 'ทรงผมนักผจญภัยตั้งเท่', category: 'hair', price: 90, colorHex: '#1f1b24', descriptionTh: 'ทรงผมคล่องแคล่วพร้อมลุยทุกดอย', rarity: 'common' },
  { id: 'hair_long_waves', nameTh: 'ผมยาวสลวยประดับดอกเอื้อง', category: 'hair', price: 140, colorHex: '#4a2b18', descriptionTh: 'ผมยาวตรงสลวยกลิ่นหอมดอกไม้เหนือ', rarity: 'rare' },
  { id: 'hair_twintails', nameTh: 'เปียคู่ / แกละคู่สุดคิ้วท์', category: 'hair', price: 110, colorHex: '#2e1d15', descriptionTh: 'มัดแกละเปียคู่สองข้างร่าเริงสดใส', rarity: 'common' },
  { id: 'hair_messy_bun', nameTh: 'มวยผมยุ่งๆ น่ารัก (Messy Bun)', category: 'hair', price: 115, colorHex: '#4a2b18', descriptionTh: 'ทรงมัดมวยสูงสบายๆ สไตล์วัยรุ่นเที่ยวคาเฟ่ดอย', rarity: 'common' },
  { id: 'hair_wolf_cut', nameTh: 'ทรงวูล์ฟคัทสุดเท่ (Wolf-Cut)', category: 'hair', price: 145, colorHex: '#1c1917', descriptionTh: 'ผมซอยรากไทรมีวอลลุ่มสุดฮิต', rarity: 'rare' },

  { id: 'top_morhom', nameTh: 'เสื้อม่อฮ่อมเมืองแพร่', category: 'top', price: 120, colorHex: '#233c63', descriptionTh: 'เสื้อม่อฮ่อมย้อมครามแท้ใส่สบาย', rarity: 'common' },
  { id: 'top_lanna_silk', nameTh: 'เสื้อปั๊ดพื้นเมืองล้านนา', category: 'top', price: 180, colorHex: '#b83b3b', descriptionTh: 'เสื้อป้ายข้างประดับกระดุมเงินล้านนา', rarity: 'rare' },
  { id: 'top_hoodie_doi', nameTh: 'เสื้อกันหนาวฮู้ดดอยอินทนนท์', category: 'top', price: 160, colorHex: '#e67e22', descriptionTh: 'เสื้อฮู้ดอบอุ่นรับลมหนาวบนยอดเขา', rarity: 'common' },
  { id: 'top_barista_apron', nameTh: 'เสื้อเชิ้ตบาริสต้าผ้ากันเปื้อน', category: 'top', price: 150, colorHex: '#4e342e', descriptionTh: 'ชุดทำงานร้านกาแฟสไตล์ร่วมสมัย', rarity: 'common' },
  { id: 'top_hilltribe_vest', nameTh: 'เสื้อคลุมชาวเขาปักลาย', category: 'top', price: 210, colorHex: '#166534', descriptionTh: 'งานปักมือสีสันสดใสบนผ้าทอพื้นเมือง', rarity: 'rare' },
  { id: 'top_sweater', nameTh: 'เสื้อไหมพรมถักอุ่น (Sweater)', category: 'top', price: 165, colorHex: '#be185d', descriptionTh: 'ไหมพรมหนานุ่มรับลมหนาวบนยอดดอย', rarity: 'common' },
  { id: 'top_tshirt', nameTh: 'เสื้อยืดลายช้างน้อย (T-Shirt)', category: 'top', price: 85, colorHex: '#f8fafc', descriptionTh: 'เสื้อยืดคอกลมใส่เดินเที่ยวตลาดสบายๆ', rarity: 'common' },
  { id: 'top_shirt', nameTh: 'เสื้อเชิ้ตผ้าฝ้ายคอปก', category: 'top', price: 135, colorHex: '#0284c7', descriptionTh: 'เสื้อเชิ้ตสุภาพทอมือจากฝ้ายธรรมชาติ', rarity: 'common' },

  { id: 'bottom_sinh_gold', nameTh: 'ผ้าซิ่นตีนจกลายทอง', category: 'bottom', price: 190, colorHex: '#8b1e24', descriptionTh: 'ผ้าซิ่นทอลายขวางเชิงทองงดงาม', rarity: 'rare' },
  { id: 'bottom_morhom_pants', nameTh: 'กางเกงสะดอพื้นเมือง', category: 'bottom', price: 110, colorHex: '#1e3a5f', descriptionTh: 'กางเกงขาก๊วยล้านนาสวมใส่คล่องตัว', rarity: 'common' },
  { id: 'bottom_pleated_skirt', nameTh: 'กระโปรงพลีทจีบรอบสดใส', category: 'bottom', price: 130, colorHex: '#d97706', descriptionTh: 'กระโปรงสั้นพลิ้วไหวเดินเที่ยวถนนคนเดิน', rarity: 'common' },
  { id: 'bottom_cargo_trek', nameTh: 'กางเกงคาร์โก้เดินป่า', category: 'bottom', price: 140, colorHex: '#4b5320', descriptionTh: 'กระเป๋าเยอะพร้อมออกสำรวจถ้ำและน้ำตก', rarity: 'common' },
  { id: 'bottom_sinh_indigo', nameTh: 'ผ้าซิ่นมัดหมี่ย้อมคราม', category: 'bottom', price: 170, colorHex: '#2563eb', descriptionTh: 'ผ้าซิ่นสีครามธรรมชาติเรียบหรู', rarity: 'common' },
  { id: 'bottom_jeans', nameTh: 'กางเกงยีนส์พับขาทรงสวย', category: 'bottom', price: 145, colorHex: '#1d4ed8', descriptionTh: 'ยีนส์คลาสสิกจับคู่กับเสื้อเหนือได้อย่างลงตัว', rarity: 'common' },
  { id: 'bottom_shorts', nameTh: 'กางเกงขาสั้นเที่ยวตลาด', category: 'bottom', price: 95, colorHex: '#a16207', descriptionTh: 'ขาสั้นโปร่งสบายเหมาะกับอากาศยามสาย', rarity: 'common' },
  { id: 'bottom_long_skirt', nameTh: 'กระโปรงยาววินเทจผ้าฝ้าย', category: 'bottom', price: 155, colorHex: '#7c2d12', descriptionTh: 'กระโปรงยาวพริ้วไหวสไตล์ล้านนาโมเดิร์น', rarity: 'rare' },
  { id: 'bottom_sweatpants', nameTh: 'กางเกงวอร์มกันหนาว', category: 'bottom', price: 125, colorHex: '#334155', descriptionTh: 'กางเกงวอร์มหนานุ่มพร้อมลุยอากาศหนาวบนดอย', rarity: 'common' },

  { id: 'acc_sandals_straw', nameTh: 'รองเท้าแตะสาน + หมวกงอบ', category: 'shoes_acc', price: 95, colorHex: '#c29b61', descriptionTh: 'สวมใส่สบายเข้ากับวิถีชาวนาและหมู่บ้าน', rarity: 'common' },
  { id: 'acc_boots_silver', nameTh: 'รองเท้าบูทขึ้นดอย + สร้อยเงิน', category: 'shoes_acc', price: 165, colorHex: '#5c4033', descriptionTh: 'กันลื่นบนหินน้ำตกและทางชันบนภูเขา', rarity: 'rare' },
  { id: 'acc_sneakers_flower', nameTh: 'รองเท้าผ้าใบ + ปิ่นดอกกาสะลอง', category: 'shoes_acc', price: 130, colorHex: '#f59e0b', descriptionTh: 'เดินเที่ยวกาดเช้าและถนนคนเดินได้ทั้งวัน', rarity: 'common' },
  { id: 'acc_umbrella_bosang', nameTh: 'ร่มกระดาษสาบ่อสร้าง + เกี๊ยะไม้', category: 'shoes_acc', price: 200, colorHex: '#dc2626', descriptionTh: 'เครื่องประดับเอกลักษณ์ล้านนาสุดคลาสสิก', rarity: 'rare' },
  { id: 'acc_bag_yaam', nameTh: 'ย่ามสะพายผ้าทอล้านนา', category: 'shoes_acc', price: 140, colorHex: '#b91c1c', descriptionTh: 'ย่ามสะพายข้างทอมือพร้อมพู่ไหมหลากสี', rarity: 'rare' },
  { id: 'acc_glasses', nameTh: 'แว่นตากลมวินเทจ + ผ้าใบ', category: 'shoes_acc', price: 110, colorHex: '#1f2937', descriptionTh: 'แว่นตาทรงกลมสุดคิวท์สำหรับนักสำรวจเมืองเก่า', rarity: 'common' },
  { id: 'acc_hat_straw', nameTh: 'หมวกสานปีกกว้างผูกโบ', category: 'shoes_acc', price: 120, colorHex: '#eab308', descriptionTh: 'หมวกสานกันแดดสวยเก๋เวลาเดินเก็บชาและสตรอว์เบอร์รี', rarity: 'common' },
  { id: 'acc_scarf', nameTh: 'ผ้าพันคอไหมพรมทอมือรับลมหนาว', category: 'shoes_acc', price: 135, colorHex: '#be123c', descriptionTh: 'ผ้าพันคออุ่นๆ สะบัดพลิ้วบนยอดดอยทะเลหมอก', rarity: 'rare' },

  // Seasonal Secret Wearable Items (รางวัลลับจากหอดูดาวประจำฤดู — ไม่มีวางขาย)
  { id: 'secret_summer_hat', nameTh: 'หมวกสานสุริยะลับเฉพาะฤดูร้อน', category: 'shoes_acc', price: 0, colorHex: '#f59e0b', descriptionTh: 'ของสวมใส่ลับประจำฤดูร้อนจากหอดูดาวเวียงเหนือ ประดับลวดลายสุริยะทองคำ', rarity: 'legendary' },
  { id: 'secret_rainy_scarf', nameTh: 'ผ้าคลุมไหล่สายฝนดาราฤดูฝน', category: 'shoes_acc', price: 0, colorHex: '#0284c7', descriptionTh: 'ของสวมใส่ลับประจำฤดูฝนจากหอดูดาวเวียงเหนือ สีครามระยิบดั่งฟ้ายามฝนซา', rarity: 'legendary' },
  { id: 'secret_winter_scarf', nameTh: 'ผ้าพันคอทางช้างเผือกฤดูหนาว', category: 'shoes_acc', price: 0, colorHex: '#6366f1', descriptionTh: 'ของสวมใส่ลับประจำฤดูหนาวจากหอดูดาวเวียงเหนือ ทอประกายดาราใต้แสงจันทร์', rarity: 'legendary' },
];

// Procedural generator to guarantee a rich, authentic 1,000+ item catalog
const FOOD_PREFIXES = ['ข้าวซอย', 'ขนมจีนน้ำเงี้ยว', 'แกงฮังเล', 'แกงโฮะ', 'คั่วแค', 'ตำขนุน', 'แอ๊บอ่องออ', 'จิ๊นส้มหมก', 'ข้าวเงี้ยว', 'แกงผักปั๋ง', 'ยำจิ๊นไก่', 'จอผักกาด', 'หมูย่างมะแขว่น', 'ส้าสะดุ้ง', 'ขนมวง', 'ข้าวแคบ', 'ถั่วเน่าแผ่นปิ้ง', 'น้ำพริกข่า', 'น้ำพริกตาแดง', 'ข้าวต้มหัวหงอก'];
const FOOD_SUFFIXES = ['สูตรโบราณ', 'ดอยคำ', 'แม่ฮ่องสอน', 'น่านนคร', 'ลำปางหลวง', 'เชียงแสน', 'เวียงกุมกาม', 'ไทลื้อ', 'รสดั้งเดิม', 'เตาถ่าน'];

const INGREDIENT_BASES = ['ยอดผักปั๋ง', 'ดอกงิ้วแห้ง', 'มะแขว่นคั่ว', 'ขมิ้นชันดอย', 'ถั่วเน่าแข็บ', 'ผักกาดเขียว', 'เห็ดถอบป่า', 'หน่อไม้ไร่', 'พริกแกงเผ็ด', 'ข่าอ่อน', 'ใบตองตึง', 'น้ำอ้อยเคี่ยว', 'งาขี้ม่อน', 'ข้าวคั่วหอม', 'ตะไคร้หอม'];
const INGREDIENT_FORMS = ['คัดพิเศษ', 'จากสวนอินทรีย์', 'กาดเช้า', 'ตากแห้ง', 'อบสมุนไพร', 'ห่อใบตอง', 'โหลแก้ว', 'ถุงผ้าดิบ'];

const HERB_BASES = ['ว่านเสน่ห์จันทร์', 'ไพลดำ', 'เจตมูลเพลิง', 'รางจืดป่า', 'ขิงดำดอย', 'ชาอัสสัม', 'เกสรบัวหลวง', 'สมอไทย', 'มะขามป้อมป่า', 'ใบหนาดหอม', 'เห็ดหลินจือป่า', 'ฟ้าทะลายโจรดอย'];
const HERB_FORMS = ['ตากแห้ง', 'สกัดเย็น', 'มัดช่อ', 'ดองน้ำผึ้ง', 'บดผง', 'จากยอดดอย', 'ถ้ำลึก', 'ริมธารน้ำตก', 'คัดเกรดพรีเมียม'];

const AMULET_BASES = ['ตะกรุดใบลาน', 'ผ้ายันต์ล้านนา', 'พระเครื่องกรุเวียง', 'ลูกประคำไม้สัก', 'เขี้ยวแก้วสารพัดนึก', 'เทียนสะเดาะเคราะห์', 'ดอกไม้ไหว้สา', 'สายสิญจน์มงคล', 'กระดิ่งทองเหลือง', 'พานขันแก้วทั้งสาม'];
const AMULET_ORIGINS = ['วัดพระธาตุดอยสุเทพ', 'วัดเจดีย์หลวง', 'วัดร่องขุ่น', 'วัดพระสิงห์', 'วัดภูมินทร์', 'วัดอุโมงค์', 'ศาลเจ้าพ่อขุนตาน', 'ถ้ำเชียงดาว', 'ลำพูน', 'เชียงตุง'];

const TEXTILE_BASES = ['ผ้าซิ่นตีนจก', 'ผ้ามัดหมี่', 'ผ้าทอน้ำไหล', 'ผ้าคลุมไหล่ฝ้ายเข็น', 'ย่ามชนเผ่า', 'ตุงไชย', 'ตุงใยแมงมุม', 'ผ้าปักม้ง', 'หมอนขิดล้านนา', 'พรมทอพื้นเมือง'];
const TEXTILE_COLORS = ['สีแดงชาด', 'สีครามเข้ม', 'สีเหลืองขมิ้น', 'สีเขียวตอง', 'สีชมพูกลีบบัว', 'สีทองอร่าม', 'สีเปลือกมังคุด', 'สีขาวงาช้าง', 'สีน้ำตาลเปลือกไม้', 'สีส้มแสด'];

const FURNITURE_BASES = ['ตั่งไม้สัก', 'ขันโตกลายเครือเถา', 'โคมไฟกะลามะพร้าว', 'หีบไม้แกะสลัก', 'แจกันดินเผา', 'ชั้นวางถ้วยรางวัล', 'ฉากกั้นลายไทย', 'เก้าอี้หวายสาน', 'โต๊ะน้ำชาไม้ไผ่', 'กรอบรูปภาพวาดล้านนา', 'พัดสานไม้ไผ่', 'ระฆังลมทองเหลือง'];
const FURNITURE_STYLES = ['ลายล้านนา', 'สไตล์จีนร่วมสมัย', 'สไตล์อังกฤษคลาสสิก', 'สไตล์อเมริกันลอฟท์', 'สไตล์แคนาดาเคบิน', 'สไตล์สิงคโปร์โมเดิร์น', 'สไตล์เรือนไทยภาคใต้', 'ลงรักปิดทอง', 'ไม้สักเก่า', 'ทาสีพาสเทล'];

const WARDROBE_STYLES: Array<{ cat: ItemCategory; bases: string[]; vars: string[] }> = [
  { cat: 'hair', bases: ['ผมบ๊อบ', 'ผมเกล้า', 'ผมลอน', 'ผมซอยสั้น', 'มวยคู่', 'เปียข้าง', 'ผมฟูน่ารัก', 'ทรงกะลาครอบสุดคิ้วท์'], vars: ['ดำขลับ', 'น้ำตาลเกาลัด', 'คาราเมล', 'ประกายทอง', 'เทาเงิน', 'ชมพูซากุระดอย', 'น้ำตาลเข้ม', 'ม่วงอัญชัน'] },
  { cat: 'top', bases: ['เสื้อม่อฮ่อม', 'เสื้อปั๊ด', 'เสื้อคอกลมผ้าฝ้าย', 'เสื้อกั๊กปักลาย', 'เสื้อสเวตเตอร์ดอย', 'เสื้อเชิ้ตลินิน', 'เสื้อคลุมยูกาตะเหนือ', 'เสื้อยืดลายช้างน้อย'], vars: ['คราม', 'แดงชาด', 'ครีม', 'เขียวไพร', 'ส้มอิฐ', 'เหลืองดอกคูน', 'ชมพูกาสะลอง', 'น้ำตาลโกโก้'] },
  { cat: 'bottom', bases: ['ผ้าซิ่น', 'กางเกงสะดอ', 'กระโปรงพลีท', 'กางเกงยีนส์พับขา', 'กางเกงขาสั้นเดินตลาด', 'กางเกงผ้าฝ้ายทรงหลวม', 'กระโปรงยาวทอมือ'], vars: ['ลายขวางทอง', 'ย้อมคราม', 'สีเอิร์ธโทน', 'ลายดอกบัวตอง', 'สีดำขลับ', 'สีขาวงา', 'ลายน้ำไหล', 'สีแดงทับทิม'] },
  { cat: 'shoes_acc', bases: ['รองเท้าแตะสาน', 'บูทเดินป่า', 'ผ้าใบแคนวาส', 'รองเท้าเกี๊ยะ', 'หมวกสานปีกกว้าง', 'ปิ่นปักผมเงิน', 'แว่นตากลมวินเทจ', 'กระเป๋าสะพายย่าม'], vars: ['ลายดอก', 'ขอบทอง', 'สีไม้สัก', 'สีครีม', 'สีแดงมงคล', 'สีเขียวมรกต', 'สีฟ้าคราม', 'ประดับพู่'] },
];

const POSTCARD_PLACES = ['ดอยอินทนนท์', 'แม่กำปอง', 'ม่อนแจ่ม', 'กว๊านพะเยา', 'ปายในสายหมอก', 'ผาช่อ', 'แกรนด์แคนยอนเชียงใหม่', 'วัดร่องเสือเต้น', 'ไร่ชาฉุยฟง', 'ถนนคนเดินท่าแพ', 'น้ำตกทีลอซูเหนือ', 'ดอยเสมอดาว'];
const POSTCARD_TIMES = ['ยามเช้าหมอกลง', 'ยามบ่ายแดดอุ่น', 'ยามพระอาทิตย์ตก', 'คืนยี่เป็งลอยโคม', 'หลังฝนตกใหม่'];

const GIFT_BASES = ['ช่อดอกกาสะลอง', 'กล่องชาอู่หลงดอย', 'ตะกร้าผลไม้เมืองหนาว', 'ผ้าเช็ดหน้าทอมือ', 'น้ำผึ้งป่าเดือนห้า', 'เครื่องเงินลายดอกพิกุล', 'โคมกระดาษสาจิ๋ว', 'ชุดกาแฟดริปพกพา', 'ขนมเปี๊ยะกุหลาบเวียงพิงค์', 'เทียนหอมกลิ่นตะไคร้'];
const GIFT_TIERS = ['ห่อผ้าขาวม้า', 'ผูกริบบิ้นทอง', 'บรรจุชะลอมสาน', 'กล่องไม้สักจิ๋ว', 'ฉบับพิเศษ'];

const TOOL_BASES = ['สวิงตักปลา', 'ตะกร้าเก็บสมุนไพร', 'กาน้ำร้อนทองแดง', 'ตะเกียงเจ้าพายุ', 'พลั่วพรวนดิน', 'กรรไกรตัดใบชา', 'กระติกน้ำไม้ไผ่', 'เข็มทิศเดินป่า', 'กลองสะบัดชัยพกพา', 'ซึงไม้สักเสียงใส'];
const TOOL_TIERS = ['มาตรฐาน', 'ช่างฝีมือ', 'สล่าล้านนา', 'ทองเหลืองโบราณ', 'ทนฝน', 'ระดับปรมาจารย์'];

const TROPHY_BASES = ['ถ้วยรางวัลชาวดอย', 'เหรียญตราเมืองเหนือ', 'รูปปั้นช้างเผือกจิ๋ว', 'โคมตั้งโต๊ะจำลอง', 'โล่ช่างทอดีเด่น', 'รางวัลนักชิมกาดเช้า', 'เกียรติบัตรคนรักสัตว์', 'ตุ๊กตาไม้แกะสลักน่ารัก'];
const TROPHY_TIERS = ['ทองแดง', 'เงิน', 'ทองคำ', 'มรกต', 'เพชรล้านนา'];

function buildFullCatalog(): CatalogItem[] {
  const items: CatalogItem[] = [...CURATED_ITEMS];
  const usedIds = new Set(items.map((i) => i.id));
  let seq = 1;

  const pushItem = (item: Omit<CatalogItem, 'id'> & { id?: string }) => {
    const id = item.id && !usedIds.has(item.id) ? item.id : `lanna_item_${seq++}`;
    usedIds.add(id);
    items.push({ ...item, id });
  };

  // 1. Foods (~200)
  for (const pre of FOOD_PREFIXES) {
    for (const suf of FOOD_SUFFIXES) {
      pushItem({
        nameTh: `${pre}${suf}`,
        category: 'food',
        price: 35 + ((seq * 7) % 140),
        energyRestore: 18 + ((seq * 5) % 45),
        affinityBonus: 6 + (seq % 10),
        descriptionTh: `อาหารพื้นเมืองภาคเหนือปรุงสดใหม่ ${pre}${suf}`,
        rarity: seq % 11 === 0 ? 'rare' : 'common',
      });
    }
  }

  // 2. Ingredients (~120)
  for (const base of INGREDIENT_BASES) {
    for (const form of INGREDIENT_FORMS) {
      pushItem({
        nameTh: `${base} (${form})`,
        category: 'ingredient',
        price: 15 + ((seq * 3) % 65),
        descriptionTh: `วัตถุดิบทำอาหารเหนือคุณภาพดี ${base}${form}`,
        rarity: 'common',
      });
    }
  }

  // 3. Rare Herbs (~108)
  for (const base of HERB_BASES) {
    for (const form of HERB_FORMS) {
      pushItem({
        nameTh: `${base}${form}`,
        category: 'herb',
        price: 55 + ((seq * 11) % 240),
        energyRestore: 15 + (seq % 25),
        affinityBonus: 10 + (seq % 12),
        heldVisual: 'herbs',
        descriptionTh: `สมุนไพรล้านนาหายากจากขุนเขาและป่าดิบชื้น`,
        rarity: seq % 5 === 0 ? 'rare' : 'common',
      });
    }
  }

  // 4. Amulets & Relics (~100)
  for (const base of AMULET_BASES) {
    for (const orig of AMULET_ORIGINS) {
      pushItem({
        nameTh: `${base} ${orig}`,
        category: 'amulet',
        price: 80 + ((seq * 13) % 450),
        affinityBonus: 12 + (seq % 15),
        heldVisual: 'incense',
        descriptionTh: `เครื่องรางและของบูชาเสริมสิริมงคลแห่ง${orig}`,
        rarity: seq % 7 === 0 ? 'legendary' : 'rare',
      });
    }
  }

  // 5. Textiles (~100)
  for (const base of TEXTILE_BASES) {
    for (const col of TEXTILE_COLORS) {
      pushItem({
        nameTh: `${base}${col}`,
        category: 'textile',
        price: 110 + ((seq * 17) % 360),
        affinityBonus: 12 + (seq % 12),
        heldVisual: 'woven_cloth',
        descriptionTh: `ผ้าทอมือและตุงมงคลประณีต${col}`,
        rarity: seq % 4 === 0 ? 'rare' : 'common',
      });
    }
  }

  // 6. Furniture & Decor (~120)
  for (const base of FURNITURE_BASES) {
    for (const style of FURNITURE_STYLES) {
      pushItem({
        nameTh: `${base} (${style})`,
        category: 'furniture',
        price: 140 + ((seq * 19) % 620),
        descriptionTh: `เฟอร์นิเจอร์และของตกแต่งบ้าน 2 ชั้น ${style}`,
        rarity: seq % 6 === 0 ? 'rare' : 'common',
      });
    }
  }

  // 7. Separate Wardrobe Pieces (~248)
  const paletteHexes = ['#241914', '#233c63', '#b83b3b', '#e67e22', '#166534', '#8b1e24', '#d97706', '#f59e0b'];
  for (const group of WARDROBE_STYLES) {
    for (const base of group.bases) {
      for (const v of group.vars) {
        pushItem({
          nameTh: `${base}${v}`,
          category: group.cat,
          price: 75 + ((seq * 9) % 220),
          colorHex: paletteHexes[seq % paletteHexes.length],
          descriptionTh: `แฟชั่นมิกซ์แอนด์แมตช์แยกชิ้นสวมใส่ได้อิสระ`,
          rarity: seq % 8 === 0 ? 'rare' : 'common',
        });
      }
    }
  }

  // 8. Postcards (~60)
  for (const place of POSTCARD_PLACES) {
    for (const t of POSTCARD_TIMES) {
      pushItem({
        nameTh: `โปสการ์ด${place} (${t})`,
        category: 'postcard',
        price: 45 + (seq % 40),
        affinityBonus: 10 + (seq % 8),
        descriptionTh: `โปสการ์ดสะสมภาพวาดวิวสวยแห่ง${place}`,
        rarity: 'common',
      });
    }
  }

  // 9. Gifts (~50)
  for (const base of GIFT_BASES) {
    for (const tier of GIFT_TIERS) {
      pushItem({
        nameTh: `${base} (${tier})`,
        category: 'gift',
        price: 70 + ((seq * 11) % 210),
        affinityBonus: 16 + (seq % 18),
        descriptionTh: `ของขวัญสื่อใจสำหรับมอบให้ชาวบ้านเพิ่มระดับความสนิทสนม`,
        rarity: seq % 3 === 0 ? 'rare' : 'common',
      });
    }
  }

  // 10. Tools (~60)
  for (const base of TOOL_BASES) {
    for (const tier of TOOL_TIERS) {
      pushItem({
        nameTh: `${base} รุ่น${tier}`,
        category: 'tool',
        price: 90 + ((seq * 13) % 300),
        descriptionTh: `อุปกรณ์ประกอบอาชีพและสำรวจดินแดนล้านนา`,
        rarity: tier === 'ระดับปรมาจารย์' ? 'legendary' : 'common',
      });
    }
  }

  // 11. Displayable Trophies (~40)
  for (const base of TROPHY_BASES) {
    for (const tier of TROPHY_TIERS) {
      pushItem({
        nameTh: `${base} ระดับ${tier}`,
        category: 'trophy',
        price: 200 + ((seq * 23) % 700),
        displayableTrophy: true,
        descriptionTh: `ของรางวัลทรงคุณค่าสำหรับตั้งโชว์บนชั้นในบ้าน 2 ชั้น`,
        rarity: tier === 'เพชรล้านนา' ? 'legendary' : 'rare',
      });
    }
  }

  return items;
}

export const CATALOG_ITEMS: CatalogItem[] = buildFullCatalog();

export const CATALOG_BY_ID: Record<string, CatalogItem> = Object.fromEntries(
  CATALOG_ITEMS.map((item) => [item.id, item]),
);

export const CATEGORY_LABELS_TH: Record<ItemCategory | 'all', string> = {
  all: 'ทั้งหมด',
  food: 'อาหารเหนือ & ขนม',
  ingredient: 'วัตถุดิบทำครัว',
  herb: 'สมุนไพรดอย',
  amulet: 'เครื่องราง & ของบูชา',
  textile: 'ผ้าทอ & ตุงล้านนา',
  hair: 'ทรงผมแยกชิ้น',
  top: 'เสื้อแยกชิ้น',
  bottom: 'กางเกง/กระโปรง/ผ้าซิ่น',
  shoes_acc: 'รองเท้า & เครื่องประดับ',
  furniture: 'เฟอร์นิเจอร์ตกแต่งบ้าน',
  tool: 'อุปกรณ์อาชีพ',
  postcard: 'โปสการ์ดสะสม',
  gift: 'ของขวัญชาวบ้าน',
  trophy: 'ของรางวัลตั้งโชว์',
};
