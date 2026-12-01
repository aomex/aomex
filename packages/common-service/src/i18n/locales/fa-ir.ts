import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** fa-IR */
export default I18n.satisfies(zh).define({
  services_destroying:
    'سرویس‌ها در حال خاموش شدن هستند؛ نمی‌توان «{{key}}» را بارگذاری کرد',
  invalid_service_export:
    'combineServices["{{key}}"]: به کلاس Service، صادرات default یا ماژولی با دقیقاً یک کلاس Service نیاز است',
});
