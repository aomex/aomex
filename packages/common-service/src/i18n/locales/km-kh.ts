import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** km-KH */
export default I18n.satisfies(zh).define({
  services_destroying: 'សេវាកម្មកំពុងបិទ មិនអាចផ្ទុក «{{key}}» បានទេ',
  invalid_service_export:
    'combineServices["{{key}}"]: ត្រូវការថ្នាក់ Service ការនាំចេញ default ឬម៉ូឌុលដែលនាំចេញថ្នាក់ Service តែមួយប៉ុណ្ណោះ',
});
