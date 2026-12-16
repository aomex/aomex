import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** vi-vn */
export default I18n.satisfies(zh).define({
  empty_key: 'key không được để trống',
  invalid_limit: 'limit phải là số nguyên dương, nhận được: {{limit}}',
  invalid_amount:
    'amount phải là số nguyên dương không vượt quá limit, nhận được: {{amount}}',
  invalid_window:
    'window.duration phải là khoảng thời gian dương, nhận được: {{duration}}',
  invalid_time_zone:
    'window.timeZone không phải múi giờ IANA hợp lệ, nhận được: {{timeZone}}',
  atomic_payload_invalid:
    'Tập lệnh nguyên tử của hạn mức đã trả về kết quả không thể phân tích',
});
