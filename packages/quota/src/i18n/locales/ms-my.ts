import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ms-my */
export default I18n.satisfies(zh).define({
  empty_key: 'key tidak boleh kosong',
  invalid_limit: 'limit mestilah integer positif, diterima: {{limit}}',
  invalid_amount:
    'amount mestilah integer positif yang tidak melebihi limit, diterima: {{amount}}',
  invalid_window: 'window.duration mestilah tempoh positif, diterima: {{duration}}',
  invalid_time_zone:
    'window.timeZone bukan zon waktu IANA yang sah, diterima: {{timeZone}}',
  atomic_payload_invalid:
    'Skrip atom kuota mengembalikan hasil yang tidak dapat dihuraikan',
});
