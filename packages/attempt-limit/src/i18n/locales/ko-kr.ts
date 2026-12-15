import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ko-kr */
export default I18n.satisfies(zh).define({
  empty_key: 'key는 비워 둘 수 없습니다',
  invalid_limit: 'limit는 양의 정수여야 합니다. 받은 값: {{limit}}',
  invalid_window: 'window.duration은 양의 기간이어야 합니다. 받은 값: {{duration}}',
  invalid_lockout: 'lockout은 양의 기간이어야 합니다. 받은 값: {{lockout}}',
  invalid_window_mode: 'window.mode는 fixed 또는 sliding이어야 합니다. 받은 값: {{mode}}',
  atomic_payload_invalid: '시도 제한 원자 스크립트가 해석할 수 없는 결과를 반환했습니다',
});
