import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** 繁體中文（香港） */
export default I18n.satisfies(zh).define({
  missing_transaction: '客戶端缺少 $transaction 方法',
  invalid_transaction_client: '事務回調收到的客戶端無效',
  nested_transaction_unsupported: '目前的事務客戶端不支援嵌套事務',
  nested_transaction_array: '已開啟的事務裡不能使用陣列形式，請改用回調',
  root_only_inside_transaction:
    '事務進行中不能呼叫 {{method}}，該呼叫不會改走事務外的客戶端',
  invalid_transaction_input: '已開啟的事務裡，事務參數必須是回調函數',
  invalid_extends_result: '$extends 必須傳回客戶端物件',
  missing_member: '找不到 {{method}}',
  record_already_exists: '記錄已存在',
});
