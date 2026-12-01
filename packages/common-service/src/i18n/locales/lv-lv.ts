import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** lv-LV */
export default I18n.satisfies(zh).define({
  services_destroying: 'Pakalpojumi tiek apturēti; nevar ielādēt „{{key}}“',
  invalid_service_export:
    'combineServices["{{key}}"]: nepieciešama Service klase, default eksports vai modulis ar tieši vienu Service klasi',
});
