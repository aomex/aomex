import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** th-TH */
export default I18n.satisfies(zh).define({
  missing_transaction: 'ไคลเอนต์ไม่มีเมธอด transaction',
  invalid_transaction_client: 'คอลแบ็กของธุรกรรมได้รับไคลเอนต์ที่ไม่ถูกต้อง',
  nested_transaction_unsupported: 'ไคลเอนต์ธุรกรรมปัจจุบันไม่รองรับธุรกรรมซ้อน',
  root_only_inside_transaction:
    'ไม่สามารถเรียก {{method}} ระหว่างธุรกรรมได้ การเรียกนี้จะไม่ถูกส่งไปยังไคลเอนต์นอกธุรกรรม',
  invalid_transaction_input: 'ในธุรกรรมที่เปิดอยู่ อาร์กิวเมนต์ต้องเป็นฟังก์ชันคอลแบ็ก',
  missing_member: 'ไม่พบ {{method}}',
  record_already_exists: 'มีเรคคอร์ดนี้อยู่แล้ว',
  invalid_table: 'ต้องส่งอ็อบเจ็กต์ตารางของ Drizzle',
  invalid_output_entity: 'ต้องส่งตารางหรือวิวของ Drizzle',
  invalid_enum: 'ต้องส่งอีนัมของ Drizzle',
  invalid_column_value: 'ค่าของคอลัมน์ไม่ถูกต้อง',
});
