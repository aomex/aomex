import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** 繁體中文（香港） */
export default I18n.satisfies(zh).define({
  wrong_type: '值的類型不正確',
  not_integer: '值不是整數',
  single_flight_no_result: '單飛未獲得共享結果',
  atomic_keys_mismatch:
    '原子腳本聲明的鍵數量與傳入不一致，聲明 {{expected}}，實際 {{actual}}',
  atomic_key_not_allowed: '原子腳本禁止訪問未聲明的鍵：{{key}}',
  atomic_num_keys_invalid: '原子腳本 numKeys 必須為非負整數，收到：{{numKeys}}',
  atomic_result_invalid: '原子腳本必須返回字串',
  atomic_flow_empty_steps: '原子流程 steps 不能為空',
  atomic_flow_bad_key: '原子流程 KEYS 下標無效：{{key}}（numKeys={{numKeys}}）',
  atomic_flow_bad_argv: '原子流程 ARGV 下標無效：{{argv}}',
  atomic_flow_bad_ref: '原子流程 ref 名非法：{{ref}}',
  atomic_flow_missing_ref: '原子流程使用了未賦值的 ref：{{ref}}',
  atomic_flow_no_return: '原子流程未執行 return',
  atomic_flow_bad_number: '原子流程遇到無法作為有限數字使用的值：{{value}}',
  atomic_flow_bad_px: '原子流程過期時間必須為正整數毫秒，收到：{{px}}',
  atomic_flow_bad_rank: '原子流程的有序集合下標必須為整數，收到：{{rank}}',
  atomic_flow_empty_cond: '原子流程 and/or 條件不能為空',
  atomic_flow_duplicate_key: '原子流程鍵名重複：{{name}}',
  atomic_flow_unknown_key: '原子流程使用了未聲明的鍵名：{{name}}',
  atomic_flow_empty_key_name: '原子流程鍵名不能為空',
  atomic_key_missing: '原子流程缺少鍵：{{name}}',
  atomic_flow_duplicate_argv: '原子流程參數名重複：{{name}}',
  atomic_flow_unknown_argv: '原子流程使用了未聲明的參數名：{{name}}',
  atomic_flow_empty_argv_name: '原子流程參數名不能為空',
  atomic_argv_missing: '原子流程缺少參數：{{name}}',
});
