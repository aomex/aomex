import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** vi-VN */
export default I18n.satisfies(zh).define({
  eject: 'Xuất danh sách nhiệm vụ theo lịch trình',
  start: 'Bắt đầu một nhiệm vụ theo lịch trình',
  stop: 'Dừng các tác vụ đã lên lịch',
  stats: 'Kiểm tra trạng thái thực hiện các tác vụ đã lên lịch',
  not_started: 'Tác vụ theo lịch trình chưa được bắt đầu, cổng: {{port}}',
  invalid_cron_time:
    'Biểu thức cron của tác vụ định kỳ {{command}} không hợp lệ: {{time}}',
  invalid_port:
    'Các tác vụ định kỳ đang dùng cổng dịch vụ không hợp lệ: {{port}} (phạm vi hợp lệ: 1-65535)',
  invalid_stuck_timeout:
    'Giới hạn thời gian bị kẹt của tác vụ định kỳ {{command}} không hợp lệ: {{timeout}} (phải lớn hơn 0)',
  invalid_max_old_space_size:
    'maxOldSpaceSize của tác vụ định kỳ {{command}} không hợp lệ: {{size}} (phải là số nguyên lớn hơn 0, đơn vị MiB)',
  invalid_max_old_space_size_percentage:
    'maxOldSpaceSize của tác vụ định kỳ {{command}} không hợp lệ: {{size}} (phần trăm phải lớn hơn 0 và không vượt quá 100, ví dụ 20%)',
  invalid_uv_threadpool_size:
    "uvThreadpoolSize của tác vụ định kỳ {{command}} không hợp lệ: {{size}} (phải là số nguyên từ 1 đến 1024, hoặc 'system')",
  invalid_v8_pool_size:
    "v8PoolSize của tác vụ định kỳ {{command}} không hợp lệ: {{size}} (phải là số nguyên từ 1 đến 16, hoặc 'system')",
  invalid_malloc_arena_max:
    "mallocArenaMax của tác vụ định kỳ {{command}} không hợp lệ: {{size}} (phải là số nguyên lớn hơn 0, hoặc 'system')",
  task_not_exited:
    'Tác vụ định kỳ {{command}} không thoát bình thường và đã bị buộc dừng',
  task_stuck_timeout:
    'Tác vụ định kỳ {{command}} bị kẹt quá {{timeout}} và đã bị buộc dừng',
  task_round_failed:
    'Tác vụ định kỳ {{command}} thất bại ở vòng này, và việc lập lịch vẫn tiếp tục',
  task_lease_failed:
    'Tác vụ định kỳ {{command}} không duy trì được cuộc tranh chấp và sẽ thử lại sau giây lát',
});
