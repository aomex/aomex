import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uz-uz */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper bo‘sh bo‘lmasligi kerak',
  empty_destination: 'destination bo‘sh bo‘lmasligi kerak',
  invalid_ttl: 'ttl musbat davomiylik bo‘lishi kerak, olindi: {{ttl}}',
  invalid_cooldown: 'cooldown musbat davomiylik bo‘lishi kerak, olindi: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts musbat butun son bo‘lishi kerak, olindi: {{maxAttempts}}',
  invalid_code_length:
    'codeLength 4–12 oralig‘idagi butun son bo‘lishi kerak, olindi: {{codeLength}}',
});
