import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uk-ua */
export default I18n.satisfies(zh).define({
  empty_key: 'key не може бути порожнім',
  invalid_limit: 'limit має бути додатним цілим числом, отримано: {{limit}}',
  invalid_amount:
    'amount має бути додатним цілим числом не більшим за limit, отримано: {{amount}}',
  invalid_window: 'window.duration має бути додатною тривалістю, отримано: {{duration}}',
  invalid_time_zone:
    'window.timeZone не є дійсним часовим поясом IANA, отримано: {{timeZone}}',
  atomic_payload_invalid:
    'Атомарний скрипт квоти повернув результат, який неможливо розібрати',
});
