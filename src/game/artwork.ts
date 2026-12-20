import coverPanoramicImg from '../assets/images/lanna_epic_panoramic_cover_1797515525889.jpg';
import coverShowcaseImg from '../assets/images/lanna_cover_showcase_1797349814964.jpg';
import waterfallZoneImg from '../assets/images/lanna_zone_waterfall_1797349814540.jpg';
import mountainZoneImg from '../assets/images/lanna_zone_mountain_1797349813735.jpg';
import villageZoneImg from '../assets/images/lanna_zone_village_1797349815446.jpg';
import marketZoneImg from '../assets/images/lanna_zone_market_1797349815685.jpg';
import flowerGardenZoneImg from '../assets/images/lanna_flower_garden_1797683516892.jpg';
import { ZoneId } from './types';

export const LANNA_COVER_ART = coverPanoramicImg;

export const LANNA_ZONE_ART: Record<ZoneId | 'seasonal', string> = {
  waterfall: waterfallZoneImg,
  mountain: mountainZoneImg,
  village: villageZoneImg,
  oldtown: marketZoneImg,
  morning_market: marketZoneImg,
  night_market: marketZoneImg,
  homestay: mountainZoneImg,
  flower_garden: flowerGardenZoneImg,
  seasonal: coverShowcaseImg,
};
