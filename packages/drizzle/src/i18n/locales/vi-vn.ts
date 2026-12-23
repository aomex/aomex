import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** vi-VN */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Máy khách thiếu phương thức transaction',
  invalid_transaction_client: 'Callback giao dịch nhận được máy khách không hợp lệ',
  nested_transaction_unsupported:
    'Máy khách giao dịch hiện tại không hỗ trợ giao dịch lồng nhau',
  root_only_inside_transaction:
    'Không thể gọi {{method}} khi giao dịch đang chạy; lời gọi sẽ không chuyển sang máy khách ngoài giao dịch',
  invalid_transaction_input: 'Trong giao dịch đã mở, đối số phải là hàm callback',
  missing_member: 'Không tìm thấy {{method}}',
  record_already_exists: 'Bản ghi đã tồn tại',
  invalid_table: 'Phải truyền đối tượng bảng Drizzle',
  invalid_output_entity: 'Phải truyền bảng hoặc view Drizzle',
  invalid_enum: 'Phải truyền enum Drizzle',
  invalid_column_value: 'Giá trị cột không hợp lệ',
});
