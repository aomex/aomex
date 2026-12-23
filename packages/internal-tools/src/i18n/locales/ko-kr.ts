import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** ko-KR */
export default I18n.satisfies(zh).define({
  invalid_bytes: '유효하지 않은 바이트 크기: {{value}}',
  invalid_duration: '유효하지 않은 기간: {{value}}',
  missing_env: '환경 변수가 없습니다: {{name}}',
  locale_missing_default_export: '언어 팩에 default export가 없습니다: {{file}}',
  locale_invalid_file: '언어 팩 파일 이름이 올바르지 않습니다: {{file}}',
});
