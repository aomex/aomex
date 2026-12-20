import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** th-TH */
export default I18n.satisfies(zh).define({
  eject: 'ส่งออกรายการงานที่กำหนดเวลาไว้',
  start: 'เริ่มงานที่กำหนดเวลาไว้',
  stop: 'หยุดงานที่กำหนดเวลาไว้',
  stats: 'ตรวจสอบสถานะการดำเนินการของงานที่กำหนดเวลาไว้',
  not_started: 'งานที่กำหนดเวลาไว้ไม่ได้เริ่มต้น พอร์ต: {{port}}',
  invalid_cron_time: 'นิพจน์ cron ของงานตามกำหนดเวลา {{command}} ไม่ถูกต้อง: {{time}}',
  invalid_port: 'งานตามกำหนดเวลาใช้พอร์ตบริการที่ไม่ถูกต้อง: {{port}} (ช่วงที่ถูกต้อง: 1-65535)',
  invalid_stuck_timeout:
    'ขีดจำกัดเวลาค้างของงานตามกำหนดเวลา {{command}} ไม่ถูกต้อง: {{timeout}} (ต้องมากกว่า 0)',
  invalid_max_old_space_size:
    'maxOldSpaceSize ของงานตามกำหนดเวลา {{command}} ไม่ถูกต้อง: {{size}} (ต้องเป็นจำนวนเต็มที่มากกว่า 0 หน่วย MiB)',
  invalid_max_old_space_size_percentage:
    'maxOldSpaceSize ของงานตามกำหนดเวลา {{command}} ไม่ถูกต้อง: {{size}} (เปอร์เซ็นต์ต้องมากกว่า 0 และไม่เกิน 100 เช่น 20%)',
  invalid_uv_threadpool_size:
    "uvThreadpoolSize ของงานตามกำหนดเวลา {{command}} ไม่ถูกต้อง: {{size}} (ต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง 1024 หรือ 'system')",
  invalid_v8_pool_size:
    "v8PoolSize ของงานตามกำหนดเวลา {{command}} ไม่ถูกต้อง: {{size}} (ต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง 16 หรือ 'system')",
  invalid_malloc_arena_max:
    "mallocArenaMax ของงานตามกำหนดเวลา {{command}} ไม่ถูกต้อง: {{size}} (ต้องเป็นจำนวนเต็มที่มากกว่า 0 หรือ 'system')",
  task_not_exited: 'งานตามกำหนดเวลา {{command}} ไม่ได้จบแบบปกติ จึงถูกบังคับปิด',
  task_stuck_timeout: 'งานตามกำหนดเวลา {{command}} ค้างเกิน {{timeout}} จึงถูกบังคับปิด',
  task_round_failed: 'งานตามกำหนดเวลา {{command}} ล้มเหลวในรอบนี้ และการจัดตารางดำเนินต่อไป',
  task_lease_failed:
    'งานตามกำหนดเวลา {{command}} รักษาการแข่งขันไม่สำเร็จ และจะลองใหม่ในอีกสักครู่',
});
