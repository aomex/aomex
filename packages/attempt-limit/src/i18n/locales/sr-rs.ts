import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sr-rs */
export default I18n.satisfies(zh).define({
  empty_key: 'key ne sme biti prazan',
  invalid_limit: 'limit mora biti pozitivan ceo broj, primljeno: {{limit}}',
  invalid_window: 'window.duration mora biti pozitivno trajanje, primljeno: {{duration}}',
  invalid_lockout: 'lockout mora biti pozitivno trajanje, primljeno: {{lockout}}',
  invalid_window_mode: 'window.mode mora biti fixed ili sliding, primljeno: {{mode}}',
  atomic_payload_invalid:
    'Атомска скрипта ограничења покушаја вратила је резултат који није могуће рашчланити',
});
