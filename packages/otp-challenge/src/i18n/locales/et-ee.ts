import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** et-ee */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper ei tohi olla tühi',
  empty_destination: 'destination ei tohi olla tühi',
  invalid_ttl: 'ttl peab olema positiivne kestus, saadi: {{ttl}}',
  invalid_cooldown: 'cooldown peab olema positiivne kestus, saadi: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts peab olema positiivne täisarv, saadi: {{maxAttempts}}',
  invalid_code_length:
    'codeLength peab olema täisarv vahemikus 4–12, saadi: {{codeLength}}',
});
