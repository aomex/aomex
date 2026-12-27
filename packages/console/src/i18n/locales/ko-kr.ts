import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ko-KR */
export default I18n.satisfies(zh).define({
  command_not_found: '"{{command}}" 명령이 존재하지 않습니다',
  command_found_recommended:
    '"{{command}}" 명령이 존재하지 않습니다. "aomex {{recommended}}"를 의미합니까?',
  help: {
    command: '[명령]',
    option: '[옵션]',
    version: '{{scriptName}}의 버전 번호를 표시합니다.',
    no_usage: '"{{command}}" 명령의 사용법을 찾을 수 없습니다',
  },
  prompt: {
    not_tty: '대화형 프롬프트에는 raw mode로 전환할 수 있는 TTY 표준 입력이 필요합니다',
    interrupted: '중단됨',
    min_selected: '최소 {{min}}개를 선택하세요',
    max_selected: '최대 {{max}}개까지 선택할 수 있습니다',
  },
});
