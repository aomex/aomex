import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** he-IL */
export default I18n.satisfies(zh).define({
  services_destroying: 'השירותים בתהליך כיבוי; לא ניתן לטעון את «{{key}}»',
  invalid_service_export:
    'combineServices["{{key}}"]: נדרשת מחלקת Service, ייצוא default או מודול עם בדיוק מחלקת Service אחת',
});
