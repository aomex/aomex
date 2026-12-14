import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ko-kr */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper는 비워 둘 수 없습니다',
  empty_destination: 'destination은 비워 둘 수 없습니다',
  invalid_ttl: 'ttl은 양수 기간이어야 합니다. 받은 값: {{ttl}}',
  invalid_cooldown: 'cooldown은 양수 기간이어야 합니다. 받은 값: {{cooldown}}',
  invalid_max_attempts: 'maxAttempts는 양의 정수여야 합니다. 받은 값: {{maxAttempts}}',
  invalid_code_length: 'codeLength는 4～12의 정수여야 합니다. 받은 값: {{codeLength}}',
});
