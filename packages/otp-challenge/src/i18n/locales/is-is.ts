import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** is-is */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper má ekki vera autt',
  empty_destination: 'destination má ekki vera autt',
  invalid_ttl: 'ttl verður að vera jákvæð lengd, móttekið: {{ttl}}',
  invalid_cooldown: 'cooldown verður að vera jákvæð lengd, móttekið: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts verður að vera jákvæð heiltala, móttekið: {{maxAttempts}}',
  invalid_code_length:
    'codeLength verður að vera heiltala frá 4 til 12, móttekið: {{codeLength}}',
});
