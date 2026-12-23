import { I18n } from '@aomex/common';

export const zh = I18n.define({
  missing_transaction: '客户端缺少 transaction 方法',
  invalid_transaction_client: '事务回调收到的客户端无效',
  nested_transaction_unsupported: '当前事务客户端不支持嵌套事务',
  root_only_inside_transaction:
    '事务进行中不能调用 {{method}}，该调用不会改走事务外的客户端',
  invalid_transaction_input: '已打开的事务里，事务参数必须是回调函数',
  missing_member: '找不到 {{method}}',
  record_already_exists: '记录已存在',
  invalid_table: '必须传入 Drizzle 表对象',
  invalid_output_entity: '必须传入 Drizzle 表或视图',
  invalid_enum: '必须传入 Drizzle 枚举',
  invalid_column_value: '不是合法的列值',
});
