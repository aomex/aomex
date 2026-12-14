import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lv-lv */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper nedrīkst būt tukšs',
  empty_destination: 'destination nedrīkst būt tukšs',
  invalid_ttl: 'ttl jābūt pozitīvam ilgumam, saņemts: {{ttl}}',
  invalid_cooldown: 'cooldown jābūt pozitīvam ilgumam, saņemts: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts jābūt pozitīvam veselam skaitlim, saņemts: {{maxAttempts}}',
  invalid_code_length:
    'codeLength jābūt veselam skaitlim no 4 līdz 12, saņemts: {{codeLength}}',
});
