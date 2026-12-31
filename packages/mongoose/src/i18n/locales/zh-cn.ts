import { I18n } from '@aomex/common';

export const zh = I18n.define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}}必须是 Decimal128 类型',
      not_in_range: '{{label}}超出允许的数值范围',
    },
    objectId: {
      must_be_objectId: '{{label}}必须是 ObjectId 类型',
    },
  },
  mongoose: {
    unsupported_field: '暂不支持字段 {{field}}',
    decimal_not_decimal128: '{{label}}无法无损转换为 Decimal128',
  },
  invalid_model: '必须传入由 defineMongooseModel 创建的模型',
  plain_object_requires_model: '普通对象必须传入模型',
  record_already_exists: '记录已存在',
  index: {
    help_summary: '同步 MongoDB 索引',
    load_models: '加载模型文件',
    diff: '检查待同步索引',
    no_pending: '没有需要同步的索引',
    select_message: '选择要同步的索引',
    select_hint: '↑↓ 移动 · 空格 单选/多选 · a 全选 · Enter 提交',
    confirm: '确认同步选中的 {{count}} 项索引？按 y 确认，按 n 取消',
    cancelled: '已取消同步',
    nothing_selected: '未选择任何索引',
    add: '添加',
    drop: '删除',
    not_connected: 'MongoDB 尚未连接，请先连接',
    not_tty: '请在交互式终端中运行该指令',
    drop_task: '删除 {{model}} 索引 {{name}}',
    create_task: '添加 {{model}} 索引 {{name}}',
  },
});
