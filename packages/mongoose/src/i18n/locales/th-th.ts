import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** th-TH */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} ต้องเป็นประเภท Decimal128',
      not_in_range: '{{label}} เกินช่วงค่าที่อนุญาต',
    },
    objectId: {
      must_be_objectId: '{{label}} ต้องเป็นประเภท ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'ไม่รองรับฟิลด์ {{field}}',
    decimal_not_decimal128: '{{label}} ไม่สามารถแปลงเป็น Decimal128 โดยไม่สูญเสียความแม่นยำได้',
  },
  invalid_model: 'ต้องส่งโมเดลที่สร้างโดย defineMongooseModel',
  plain_object_requires_model: 'อ็อบเจ็กต์ทั่วไปต้องส่งโมเดล',
  record_already_exists: 'มีเรคคอร์ดนี้อยู่แล้ว',
  index: {
    help_summary: 'ซิงค์ดัชนี MongoDB',
    load_models: 'โหลดไฟล์โมเดล',
    diff: 'ตรวจสอบดัชนีที่ต้องซิงค์',
    no_pending: 'ไม่มีดัชนีที่ต้องซิงค์',
    select_message: 'เลือกดัชนีที่ต้องการซิงค์',
    select_hint: '↑↓ เลื่อน · Space เลือกทีละรายการ/หลายรายการ · a เลือกทั้งหมด · Enter ส่ง',
    confirm: 'ซิงค์ดัชนีที่เลือก {{count}} รายการหรือไม่ กด y เพื่อยืนยัน n เพื่อยกเลิก',
    cancelled: 'ยกเลิกการซิงค์แล้ว',
    nothing_selected: 'ยังไม่ได้เลือกดัชนี',
    add: 'เพิ่ม',
    drop: 'ลบ',
    not_connected: 'ยังไม่ได้เชื่อมต่อ MongoDB ให้เชื่อมต่อก่อน',
    not_tty: 'โปรดรันคำสั่งนี้ในเทอร์มินัลแบบโต้ตอบ',
    drop_task: 'ลบดัชนี {{name}} ของ {{model}}',
    create_task: 'เพิ่มดัชนี {{name}} ของ {{model}}',
  },
});
