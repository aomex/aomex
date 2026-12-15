import { I18n } from '@aomex/common';

export const zh = I18n.define({
  wrong_type: '值的类型不正确',
  not_integer: '值不是整数',
  single_flight_no_result: '单飞未获得共享结果',
  atomic_keys_mismatch:
    '原子脚本声明的键数量与传入不一致，声明 {{expected}}，实际 {{actual}}',
  atomic_key_not_allowed: '原子脚本禁止访问未声明的键：{{key}}',
  atomic_num_keys_invalid: '原子脚本 numKeys 必须为非负整数，收到：{{numKeys}}',
  atomic_result_invalid: '原子脚本必须返回字符串',
  atomic_flow_empty_steps: '原子流程 steps 不能为空',
  atomic_flow_bad_key: '原子流程 KEYS 下标无效：{{key}}（numKeys={{numKeys}}）',
  atomic_flow_bad_argv: '原子流程 ARGV 下标无效：{{argv}}',
  atomic_flow_bad_ref: '原子流程 ref 名非法：{{ref}}',
  atomic_flow_missing_ref: '原子流程使用了未赋值的 ref：{{ref}}',
  atomic_flow_no_return: '原子流程未执行 return',
  atomic_flow_bad_number: '原子流程遇到无法作为有限数字使用的值：{{value}}',
  atomic_flow_bad_px: '原子流程过期时间必须为正整数毫秒，收到：{{px}}',
  atomic_flow_empty_cond: '原子流程 and/or 条件不能为空',
  atomic_flow_duplicate_key: '原子流程键名重复：{{name}}',
  atomic_flow_unknown_key: '原子流程使用了未声明的键名：{{name}}',
  atomic_flow_empty_key_name: '原子流程键名不能为空',
  atomic_key_missing: '原子流程缺少键：{{name}}',
  atomic_flow_duplicate_argv: '原子流程参数名重复：{{name}}',
  atomic_flow_unknown_argv: '原子流程使用了未声明的参数名：{{name}}',
  atomic_flow_empty_argv_name: '原子流程参数名不能为空',
  atomic_argv_missing: '原子流程缺少参数：{{name}}',
});
