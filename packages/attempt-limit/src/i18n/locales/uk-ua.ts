import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uk-ua */
export default I18n.satisfies(zh).define({
  empty_key: 'key не може бути порожнім',
  invalid_limit: 'limit має бути додатним цілим числом, отримано: {{limit}}',
  invalid_window: 'window.duration має бути додатньою тривалістю, отримано: {{duration}}',
  invalid_lockout: 'lockout має бути додатньою тривалістю, отримано: {{lockout}}',
  invalid_window_mode: 'window.mode має бути fixed або sliding, отримано: {{mode}}',
  atomic_payload_invalid:
    'Атомарний скрипт обмеження спроб повернув результат, який неможливо розібрати',
});
