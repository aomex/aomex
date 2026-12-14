import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ja-jp */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper を空にできません',
  empty_destination: 'destination を空にできません',
  invalid_ttl: 'ttl は正の期間である必要があります。受け取った値：{{ttl}}',
  invalid_cooldown: 'cooldown は正の期間である必要があります。受け取った値：{{cooldown}}',
  invalid_max_attempts:
    'maxAttempts は正の整数である必要があります。受け取った値：{{maxAttempts}}',
  invalid_code_length:
    'codeLength は 4～12 の整数である必要があります。受け取った値：{{codeLength}}',
});
