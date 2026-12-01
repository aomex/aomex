import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** ur-PK */
export default I18n.satisfies(zh).define({
  services_destroying: 'سروسز بند ہو رہی ہیں؛ «{{key}}» لوڈ نہیں کیا جا سکتا',
  invalid_service_export:
    'combineServices["{{key}}"]: Service کلاس، default ایکسپورٹ، یا بالکل ایک Service کلاس ایکسپورٹ کرنے والا ماڈیول درکار ہے',
});
