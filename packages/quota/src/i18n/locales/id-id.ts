import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** id-id */
export default I18n.satisfies(zh).define({
  empty_key: 'key tidak boleh kosong',
  invalid_limit: 'limit harus bilangan bulat positif, diterima: {{limit}}',
  invalid_amount:
    'amount harus bilangan bulat positif yang tidak melebihi limit, diterima: {{amount}}',
  invalid_window: 'window.duration harus durasi positif, diterima: {{duration}}',
  invalid_time_zone:
    'window.timeZone bukan zona waktu IANA yang valid, diterima: {{timeZone}}',
  atomic_payload_invalid: 'Skrip atom kuota mengembalikan hasil yang tidak dapat diurai',
});
