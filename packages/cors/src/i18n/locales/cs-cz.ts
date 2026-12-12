import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** cs-CZ */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'pokud je credentials true, musí být explicitně nastaven povolený zdroj (origin: konkrétní origin / whitelist / funkce, nebo allowLocalhost: true); výchozí odraz není povolen',
  credentials_with_wildcard_origin:
    'když je credentials true, nesmí být origin "*": prohlížeče tuto kombinaci nepřijímají; použijte konkrétní origin, whitelist nebo funkci vracející konkrétní origin',
});
