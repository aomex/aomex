import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** vi-VN */
export default I18n.satisfies(zh).define({
  services_destroying: 'Dịch vụ đang tắt; không thể tải 「{{key}}」',
  invalid_service_export:
    'combineServices["{{key}}"]: cần một lớp Service, một export default, hoặc một module xuất đúng một lớp Service',
});
