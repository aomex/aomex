import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** vi-vn */
export default I18n.satisfies(zh).define({
  empty_key: 'key không được để trống',
  invalid_limit: 'limit phải là số nguyên dương, nhận được: {{limit}}',
  invalid_window:
    'window.duration phải là khoảng thời gian dương, nhận được: {{duration}}',
  invalid_lockout: 'lockout phải là khoảng thời gian dương, nhận được: {{lockout}}',
  invalid_window_mode: 'window.mode phải là fixed hoặc sliding, nhận được: {{mode}}',
  atomic_payload_invalid:
    'Tập lệnh nguyên tử của giới hạn lần thử đã trả về kết quả không thể phân tích',
});
