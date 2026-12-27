import { I18n } from '@aomex/common';

export const zh = I18n.define({
  command_not_found: '命令「{{command}}」不存在',
  command_found_recommended:
    '命令「{{command}}」不存在，你是说「aomex {{recommended}}」吗？',
  help: {
    command: '[命令]',
    option: '[选项]',
    version: '显示 {{scriptName}} 的版本号',
    no_usage: '找不到命令「{{command}}」的用法',
  },
  prompt: {
    not_tty: '交互提示需要可进入原始模式的 TTY 标准输入',
    interrupted: '已中断',
    min_selected: '至少选择 {{min}} 项',
    max_selected: '最多选择 {{max}} 项',
  },
});
