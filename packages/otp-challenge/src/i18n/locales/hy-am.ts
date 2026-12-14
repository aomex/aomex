import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hy-am */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper-ը չի կարող դատարկ լինել',
  empty_destination: 'destination-ը չի կարող դատարկ լինել',
  invalid_ttl: 'ttl-ը պետք է լինի դրական տևողություն, ստացվել է՝ {{ttl}}',
  invalid_cooldown: 'cooldown-ը պետք է լինի դրական տևողություն, ստացվել է՝ {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts-ը պետք է լինի դրական ամբողջ թիվ, ստացվել է՝ {{maxAttempts}}',
  invalid_code_length:
    'codeLength-ը պետք է լինի 4–12 ամբողջ թիվ, ստացվել է՝ {{codeLength}}',
});
