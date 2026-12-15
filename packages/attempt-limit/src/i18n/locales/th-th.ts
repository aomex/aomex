import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** th-th */
export default I18n.satisfies(zh).define({
  empty_key: 'key ต้องไม่ว่างเปล่า',
  invalid_limit: 'limit ต้องเป็นจำนวนเต็มบวก ได้รับ: {{limit}}',
  invalid_window: 'window.duration ต้องเป็นระยะเวลาที่เป็นบวก ได้รับ: {{duration}}',
  invalid_lockout: 'lockout ต้องเป็นระยะเวลาที่เป็นบวก ได้รับ: {{lockout}}',
  invalid_window_mode: 'window.mode ต้องเป็น fixed หรือ sliding ได้รับ: {{mode}}',
  atomic_payload_invalid: 'สคริปต์อะตอมของการจำกัดจำนวนครั้งส่งผลลัพธ์ที่แยกวิเคราะห์ไม่ได้กลับมา',
});
