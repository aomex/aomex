import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lv-lv */
export default I18n.satisfies(zh).define({
  empty_key: 'key nedrīkst būt tukšs',
  invalid_limit: 'limit jābūt pozitīvam veselam skaitlim, saņemts: {{limit}}',
  invalid_window: 'window.duration jābūt pozitīvam ilgumam, saņemts: {{duration}}',
  invalid_lockout: 'lockout jābūt pozitīvam ilgumam, saņemts: {{lockout}}',
  invalid_window_mode: 'window.mode jābūt fixed vai sliding, saņemts: {{mode}}',
  atomic_payload_invalid:
    'Mēģinājumu ierobežojuma atomu skripts atgrieza rezultātu, ko nevar parsēt',
});
