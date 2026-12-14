import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ru-ru */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper не должен быть пустым',
  empty_destination: 'destination не должен быть пустым',
  invalid_ttl: 'ttl должен быть положительной длительностью, получено: {{ttl}}',
  invalid_cooldown:
    'cooldown должен быть положительной длительностью, получено: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts должен быть положительным целым числом, получено: {{maxAttempts}}',
  invalid_code_length:
    'codeLength должен быть целым числом от 4 до 12, получено: {{codeLength}}',
});
