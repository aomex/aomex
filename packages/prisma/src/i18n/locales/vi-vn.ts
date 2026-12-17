import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** vi-VN */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Máy khách thiếu phương thức $transaction',
  invalid_transaction_client:
    'Hàm gọi lại của giao dịch nhận được máy khách không hợp lệ',
  nested_transaction_unsupported:
    'Máy khách giao dịch hiện tại không hỗ trợ giao dịch lồng nhau',
  nested_transaction_array:
    'Không thể dùng dạng mảng trong giao dịch đã mở, hãy dùng hàm gọi lại',
  root_only_inside_transaction:
    'Không thể gọi {{method}} khi giao dịch đang diễn ra; lời gọi này sẽ không chuyển sang máy khách bên ngoài giao dịch',
  invalid_transaction_input:
    'Trong giao dịch đã mở, đối số giao dịch phải là hàm gọi lại',
  invalid_extends_result: '$extends phải trả về đối tượng máy khách',
  missing_member: 'Không tìm thấy {{method}}',
  record_already_exists: 'Bản ghi đã tồn tại',
});
