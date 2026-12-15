import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hy-am */
export default I18n.satisfies(zh).define({
  empty_key: 'key-ը չի կարող դատարկ լինել',
  invalid_limit: 'limit-ը պետք է լինի դրական ամբողջ թիվ, ստացվել է՝ {{limit}}',
  invalid_window:
    'window.duration-ը պետք է լինի դրական տևողություն, ստացվել է՝ {{duration}}',
  invalid_lockout: 'lockout-ը պետք է լինի դրական տևողություն, ստացվել է՝ {{lockout}}',
  invalid_window_mode: 'window.mode-ը պետք է լինի fixed կամ sliding, ստացվել է՝ {{mode}}',
  atomic_payload_invalid:
    'Փորձերի սահմանափակման ատոմային սկրիպտը վերադարձրել է արդյունք, որը հնարավոր չէ վերլուծել',
});
