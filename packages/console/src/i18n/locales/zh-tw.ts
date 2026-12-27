import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** 繁體中文（台灣） */
export default I18n.satisfies(zh).define({
  command_not_found: '命令「{{command}}」不存在',
  command_found_recommended:
    '命令「{{command}}」不存在，你是說「aomex {{recommended}}」嗎？',
  help: {
    command: '[命令]',
    option: '[選項]',
    version: '顯示 {{scriptName}} 的版本號',
    no_usage: '找不到命令「{{command}}」的用法',
  },
  prompt: {
    not_tty: '互動提示需要可進入原始模式的 TTY 標準輸入',
    interrupted: '已中斷',
    min_selected: '至少選擇 {{min}} 項',
    max_selected: '最多選擇 {{max}} 項',
  },
});
