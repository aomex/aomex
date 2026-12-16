import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ta-in */
export default I18n.satisfies(zh).define({
  empty_key: 'key காலியாக இருக்கக்கூடாது',
  invalid_limit: 'limit நேர்மறை முழு எண்ணாக இருக்க வேண்டும், பெறப்பட்டது: {{limit}}',
  invalid_amount:
    'amount என்பது limit-ஐ மிகாத நேர்மறை முழு எண்ணாக இருக்க வேண்டும், பெறப்பட்டது: {{amount}}',
  invalid_window:
    'window.duration நேர்மறை கால அளவாக இருக்க வேண்டும், பெறப்பட்டது: {{duration}}',
  invalid_time_zone:
    'window.timeZone செல்லுபடியான IANA நேர மண்டலம் அல்ல, பெறப்பட்டது: {{timeZone}}',
  atomic_payload_invalid: 'ஒதுக்கீட்டின் அணு ஸ்கிரிப்ட் பாகுபடுத்த முடியாத முடிவைத் திருப்பியது',
});
