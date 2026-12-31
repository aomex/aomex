import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** vi-VN */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} phải thuộc loại Decimal128',
      not_in_range: '{{label}} vượt quá phạm vi giá trị cho phép',
    },
    objectId: {
      must_be_objectId: '{{label}} phải thuộc loại ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Trường {{field}} không được hỗ trợ',
    decimal_not_decimal128:
      '{{label}} không thể chuyển đổi sang Decimal128 mà không bị mất mát',
  },
  invalid_model: 'Phải truyền vào mô hình được tạo bởi defineMongooseModel',
  plain_object_requires_model: 'Đối tượng thuần phải truyền vào model',
  record_already_exists: 'Bản ghi đã tồn tại',
  index: {
    help_summary: 'Đồng bộ chỉ mục MongoDB',
    load_models: 'Tải tệp mô hình',
    diff: 'Kiểm tra chỉ mục cần đồng bộ',
    no_pending: 'Không có chỉ mục cần đồng bộ',
    select_message: 'Chọn chỉ mục cần đồng bộ',
    select_hint: '↑↓ di chuyển · Space chọn một/nhiều · a chọn tất cả · Enter gửi',
    confirm: 'Đồng bộ {{count}} chỉ mục đã chọn? Nhấn y để xác nhận, n để hủy',
    cancelled: 'Đã hủy đồng bộ',
    nothing_selected: 'Chưa chọn chỉ mục nào',
    add: 'Thêm',
    drop: 'Xóa',
    not_connected: 'MongoDB chưa kết nối; hãy kết nối trước',
    not_tty: 'Hãy chạy lệnh này trong terminal tương tác',
    drop_task: 'Xóa chỉ mục {{name}} của {{model}}',
    create_task: 'Thêm chỉ mục {{name}} của {{model}}',
  },
});
