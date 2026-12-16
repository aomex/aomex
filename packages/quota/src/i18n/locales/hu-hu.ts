import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hu-hu */
export default I18n.satisfies(zh).define({
  empty_key: 'A key nem lehet üres',
  invalid_limit: 'A limitnek pozitív egész számnak kell lennie, kapott: {{limit}}',
  invalid_amount:
    'Az amountnak pozitív egész számnak kell lennie, és nem haladhatja meg a limitet, kapott: {{amount}}',
  invalid_window:
    'A window.durationnak pozitív időtartamnak kell lennie, kapott: {{duration}}',
  invalid_time_zone: 'A window.timeZone nem érvényes IANA időzóna, kapott: {{timeZone}}',
  atomic_payload_invalid: 'A kvóta atomi szkriptje nem elemezhető eredményt adott vissza',
});
