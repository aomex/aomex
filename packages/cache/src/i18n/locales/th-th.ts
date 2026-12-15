import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** th-TH */
export default I18n.satisfies(zh).define({
  wrong_type: 'ค่าเป็นประเภทที่ไม่ถูกต้อง',
  not_integer: 'ค่าไม่ใช่จำนวนเต็ม',
  single_flight_no_result: 'singleFlight ไม่ได้รับผลลัพธ์ที่ใช้ร่วมกัน',
  atomic_keys_mismatch:
    'จำนวนคีย์ที่สคริปต์อะตอมประกาศไม่ตรงกับที่ส่งมา ประกาศ {{expected}} จริง {{actual}}',
  atomic_key_not_allowed: 'สคริปต์อะตอมห้ามเข้าถึงคีย์ที่ไม่ได้ประกาศ: {{key}}',
  atomic_num_keys_invalid: 'numKeys ของสคริปต์อะตอมต้องเป็นจำนวนเต็มที่ไม่ติดลบ ได้รับ: {{numKeys}}',
  atomic_result_invalid: 'สคริปต์อะตอมต้องคืนค่าสตริง',
  atomic_flow_empty_steps: 'steps ของโฟลว์อะตอมต้องไม่ว่าง',
  atomic_flow_bad_key: 'ดัชนี KEYS ของโฟลว์อะตอมไม่ถูกต้อง: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'ดัชนี ARGV ของโฟลว์อะตอมไม่ถูกต้อง: {{argv}}',
  atomic_flow_bad_ref: 'ชื่อ ref ของโฟลว์อะตอมไม่ถูกต้อง: {{ref}}',
  atomic_flow_missing_ref: 'โฟลว์อะตอมใช้ ref ที่ยังไม่ได้กำหนดค่า: {{ref}}',
  atomic_flow_no_return: 'โฟลว์อะตอมไม่ได้ทำงาน return',
  atomic_flow_bad_number: 'โฟลว์อะตอมพบค่าที่ไม่สามารถใช้เป็นจำนวนจำกัดได้: {{value}}',
  atomic_flow_bad_px: 'เวลาหมดอายุของโฟลว์อะตอมต้องเป็นจำนวนเต็มบวกหน่วยมิลลิวินาที ได้รับ: {{px}}',
  atomic_flow_bad_rank: 'ดัชนีชุดเรียงลำดับของโฟลว์อะตอมต้องเป็นจำนวนเต็ม ได้รับ: {{rank}}',
  atomic_flow_empty_cond: 'เงื่อนไข and/or ของโฟลว์อะตอมต้องไม่ว่าง',
  atomic_flow_duplicate_key: 'ชื่อคีย์ของโฟลว์อะตอมซ้ำ: {{name}}',
  atomic_flow_unknown_key: 'โฟลว์อะตอมใช้ชื่อคีย์ที่ไม่ได้ประกาศ: {{name}}',
  atomic_flow_empty_key_name: 'ชื่อคีย์ของโฟลว์อะตอมต้องไม่ว่าง',
  atomic_key_missing: 'โฟลว์อะตอมขาดคีย์: {{name}}',
  atomic_flow_duplicate_argv: 'ชื่อพารามิเตอร์ของโฟลว์อะตอมซ้ำ: {{name}}',
  atomic_flow_unknown_argv: 'โฟลว์อะตอมใช้ชื่อพารามิเตอร์ที่ไม่ได้ประกาศ: {{name}}',
  atomic_flow_empty_argv_name: 'ชื่อพารามิเตอร์ของโฟลว์อะตอมต้องไม่ว่าง',
  atomic_argv_missing: 'โฟลว์อะตอมขาดพารามิเตอร์: {{name}}',
});
