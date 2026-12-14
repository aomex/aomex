import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** eu-es */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper ezin da hutsik egon',
  empty_destination: 'destination ezin da hutsik egon',
  invalid_ttl: 'ttl iraupen positiboa izan behar da, jasotakoa: {{ttl}}',
  invalid_cooldown: 'cooldown iraupen positiboa izan behar da, jasotakoa: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts zenbaki oso positiboa izan behar da, jasotakoa: {{maxAttempts}}',
  invalid_code_length:
    'codeLength 4 eta 12 arteko zenbaki osoa izan behar da, jasotakoa: {{codeLength}}',
});
