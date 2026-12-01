import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** ar-EG */
export default I18n.satisfies(zh).define({
  services_destroying: 'الخدمات قيد الإيقاف، تعذر تحميل «{{key}}»',
  invalid_service_export:
    'combineServices["{{key}}"]: يلزم صنف Service أو تصدير default أو وحدة تصدّر صنف Service واحدًا بالضبط',
});
