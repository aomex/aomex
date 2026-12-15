import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ta-in */
export default I18n.satisfies(zh).define({
  empty_key: 'key காலியாக இருக்கக்கூடாது',
  invalid_limit: 'limit நேர்மறை முழு எண்ணாக இருக்க வேண்டும், பெற்றது: {{limit}}',
  invalid_window: 'window.duration நேர்மறை கால அளவாக இருக்க வேண்டும், பெற்றது: {{duration}}',
  invalid_lockout: 'lockout நேர்மறை கால அளவாக இருக்க வேண்டும், பெற்றது: {{lockout}}',
  invalid_window_mode:
    'window.mode fixed அல்லது sliding ஆக இருக்க வேண்டும், பெற்றது: {{mode}}',
  atomic_payload_invalid:
    'முயற்சி வரம்பின் அணு ஸ்கிரிப்ட் பாகுபடுத்த முடியாத முடிவைத் திருப்பியது',
});
