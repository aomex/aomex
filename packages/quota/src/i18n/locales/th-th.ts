import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** th-th */
export default I18n.satisfies(zh).define({
  empty_key: 'key ต้องไม่ว่างเปล่า',
  invalid_limit: 'limit ต้องเป็นจำนวนเต็มบวก ได้รับ: {{limit}}',
  invalid_amount: 'amount ต้องเป็นจำนวนเต็มบวกที่ไม่เกิน limit ได้รับ: {{amount}}',
  invalid_window: 'window.duration ต้องเป็นระยะเวลาที่เป็นบวก ได้รับ: {{duration}}',
  invalid_time_zone: 'window.timeZone ไม่ใช่เขตเวลา IANA ที่ถูกต้อง ได้รับ: {{timeZone}}',
  atomic_payload_invalid: 'สคริปต์อะตอมของโควตาคืนผลลัพธ์ที่แยกวิเคราะห์ไม่ได้',
});
