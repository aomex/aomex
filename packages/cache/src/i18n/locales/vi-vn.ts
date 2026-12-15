import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** vi-VN */
export default I18n.satisfies(zh).define({
  wrong_type: 'Giá trị có loại không chính xác',
  not_integer: 'giá trị không phải là số nguyên',
  single_flight_no_result: 'singleFlight không lấy được kết quả dùng chung',
  atomic_keys_mismatch:
    'Số khóa mà tập lệnh nguyên tử khai báo không khớp với số được truyền, khai báo {{expected}}, thực tế {{actual}}',
  atomic_key_not_allowed: 'Tập lệnh nguyên tử cấm truy cập khóa chưa khai báo: {{key}}',
  atomic_num_keys_invalid:
    'numKeys của tập lệnh nguyên tử phải là số nguyên không âm, nhận được: {{numKeys}}',
  atomic_result_invalid: 'Tập lệnh nguyên tử phải trả về một chuỗi',
  atomic_flow_empty_steps: 'steps của luồng nguyên tử không được để trống',
  atomic_flow_bad_key:
    'Chỉ số KEYS của luồng nguyên tử không hợp lệ: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Chỉ số ARGV của luồng nguyên tử không hợp lệ: {{argv}}',
  atomic_flow_bad_ref: 'Tên ref của luồng nguyên tử không hợp lệ: {{ref}}',
  atomic_flow_missing_ref: 'Luồng nguyên tử đã dùng ref chưa được gán giá trị: {{ref}}',
  atomic_flow_no_return: 'Luồng nguyên tử chưa thực thi return',
  atomic_flow_bad_number:
    'Luồng nguyên tử gặp giá trị không thể dùng làm số hữu hạn: {{value}}',
  atomic_flow_bad_px:
    'Thời điểm hết hạn của luồng nguyên tử phải là số nguyên dương tính bằng mili giây, nhận được: {{px}}',
  atomic_flow_bad_rank:
    'Chỉ số tập hợp có thứ tự của luồng nguyên tử phải là số nguyên, nhận được: {{rank}}',
  atomic_flow_empty_cond: 'Điều kiện and/or của luồng nguyên tử không được để trống',
  atomic_flow_duplicate_key: 'Tên khóa của luồng nguyên tử bị trùng: {{name}}',
  atomic_flow_unknown_key: 'Luồng nguyên tử đã dùng tên khóa chưa khai báo: {{name}}',
  atomic_flow_empty_key_name: 'Tên khóa của luồng nguyên tử không được để trống',
  atomic_key_missing: 'Luồng nguyên tử thiếu khóa: {{name}}',
  atomic_flow_duplicate_argv: 'Tên tham số của luồng nguyên tử bị trùng: {{name}}',
  atomic_flow_unknown_argv: 'Luồng nguyên tử đã dùng tên tham số chưa khai báo: {{name}}',
  atomic_flow_empty_argv_name: 'Tên tham số của luồng nguyên tử không được để trống',
  atomic_argv_missing: 'Luồng nguyên tử thiếu tham số: {{name}}',
});
