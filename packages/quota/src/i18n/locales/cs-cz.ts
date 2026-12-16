import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** cs-cz */
export default I18n.satisfies(zh).define({
  empty_key: 'key nesmí být prázdný',
  invalid_limit: 'limit musí být kladné celé číslo, přijato: {{limit}}',
  invalid_amount:
    'amount musí být kladné celé číslo nepřesahující limit, přijato: {{amount}}',
  invalid_window: 'window.duration musí být kladná doba trvání, přijato: {{duration}}',
  invalid_time_zone:
    'window.timeZone není platné časové pásmo IANA, přijato: {{timeZone}}',
  atomic_payload_invalid: 'Atomický skript kvóty vrátil výsledek, který nelze zpracovat',
});
