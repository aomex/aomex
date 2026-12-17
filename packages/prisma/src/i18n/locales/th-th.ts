import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** th-TH */
export default I18n.satisfies(zh).define({
  missing_transaction: 'ไคลเอนต์ไม่มีเมธอด $transaction',
  invalid_transaction_client: 'คอลแบ็กของทรานแซกชันได้รับไคลเอนต์ที่ไม่ถูกต้อง',
  nested_transaction_unsupported: 'ไคลเอนต์ทรานแซกชันปัจจุบันไม่รองรับทรานแซกชันซ้อน',
  nested_transaction_array: 'ไม่สามารถใช้รูปแบบอาร์เรย์ในทรานแซกชันที่เปิดอยู่แล้วได้ โปรดใช้คอลแบ็ก',
  root_only_inside_transaction:
    'ไม่สามารถเรียก {{method}} ขณะที่ทรานแซกชันกำลังทำงาน การเรียกนี้จะไม่ถูกส่งไปยังไคลเอนต์นอกทรานแซกชัน',
  invalid_transaction_input:
    'ในทรานแซกชันที่เปิดอยู่แล้ว อาร์กิวเมนต์ของทรานแซกชันต้องเป็นฟังก์ชันคอลแบ็ก',
  invalid_extends_result: '$extends ต้องคืนค่าอ็อบเจกต์ไคลเอนต์',
  missing_member: 'ไม่พบ {{method}}',
  record_already_exists: 'ระเบียนมีอยู่แล้ว',
});
