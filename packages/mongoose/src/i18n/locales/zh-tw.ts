import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** 繁體中文（台灣） */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}}必須是 Decimal128 類型',
      not_in_range: '{{label}}超出允許的數值範圍',
    },
    objectId: {
      must_be_objectId: '{{label}}必須是 ObjectId 類型',
    },
  },
  mongoose: {
    unsupported_field: '暫不支援欄位 {{field}}',
    decimal_not_decimal128: '{{label}}無法無損轉換為 Decimal128',
  },
  invalid_model: '必須傳入由 defineMongooseModel 建立的模型',
  plain_object_requires_model: '普通物件必須傳入模型',
  record_already_exists: '記錄已存在',
  index: {
    help_summary: '同步 MongoDB 索引',
    load_models: '載入模型檔案',
    diff: '檢查待同步索引',
    no_pending: '沒有需要同步的索引',
    select_message: '選擇要同步的索引',
    select_hint: '↑↓ 移動 · 空白鍵 單選/多選 · a 全選 · Enter 提交',
    confirm: '確認同步選中的 {{count}} 項索引？按 y 確認，按 n 取消',
    cancelled: '已取消同步',
    nothing_selected: '未選擇任何索引',
    add: '新增',
    drop: '刪除',
    not_connected: 'MongoDB 尚未連線，請先連線',
    not_tty: '請在互動式終端中執行該指令',
    drop_task: '刪除 {{model}} 索引 {{name}}',
    create_task: '新增 {{model}} 索引 {{name}}',
  },
});
