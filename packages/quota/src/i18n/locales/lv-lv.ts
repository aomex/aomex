import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lv-lv */
export default I18n.satisfies(zh).define({
  empty_key: 'key nedrīkst būt tukšs',
  invalid_limit: 'limit jābūt pozitīvam veselam skaitlim, saņemts: {{limit}}',
  invalid_amount:
    'amount jābūt pozitīvam veselam skaitlim, kas nepārsniedz limit, saņemts: {{amount}}',
  invalid_window: 'window.duration jābūt pozitīvam ilgumam, saņemts: {{duration}}',
  invalid_time_zone: 'window.timeZone nav derīga IANA laika josla, saņemts: {{timeZone}}',
  atomic_payload_invalid:
    'Kvotas atomiskais skripts atgrieza rezultātu, ko nevar izanalizēt',
});
