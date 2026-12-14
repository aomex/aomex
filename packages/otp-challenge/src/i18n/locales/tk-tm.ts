import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** tk-tm */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper boş bolmaly däl',
  empty_destination: 'destination boş bolmaly däl',
  invalid_ttl: 'ttl oňyn dowamlylyk bolmaly, alyndy: {{ttl}}',
  invalid_cooldown: 'cooldown oňyn dowamlylyk bolmaly, alyndy: {{cooldown}}',
  invalid_max_attempts: 'maxAttempts oňyn bitewi san bolmaly, alyndy: {{maxAttempts}}',
  invalid_code_length:
    'codeLength 4–12 aralygyndaky bitewi san bolmaly, alyndy: {{codeLength}}',
});
