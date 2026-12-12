import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lv-LV */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'kad credentials ir true, atļautais avots jākonfigurē skaidri (origin: konkrēts origin / baltais saraksts / funkcija, vai allowLocalhost: true); noklusējuma refleksija nav atļauta',
  credentials_with_wildcard_origin:
    'kad credentials ir true, origin nedrīkst būt "*": pārlūkprogrammas noraida šo kombināciju; izmantojiet konkrētu origin, balto sarakstu vai funkciju, kas atgriež konkrētu origin',
});
