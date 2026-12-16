import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sk-sk */
export default I18n.satisfies(zh).define({
  empty_key: 'key nesmie byť prázdny',
  invalid_limit: 'limit musí byť kladné celé číslo, prijaté: {{limit}}',
  invalid_amount:
    'amount musí byť kladné celé číslo nepresahujúce limit, prijaté: {{amount}}',
  invalid_window: 'window.duration musí byť kladná dĺžka trvania, prijaté: {{duration}}',
  invalid_time_zone:
    'window.timeZone nie je platné časové pásmo IANA, prijaté: {{timeZone}}',
  atomic_payload_invalid:
    'Atomický skript kvóty vrátil výsledok, ktorý nie je možné spracovať',
});
