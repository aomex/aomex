import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mr-in */
export default I18n.satisfies(zh).define({
  empty_key: 'key रिक्त असू शकत नाही',
  invalid_limit: 'limit धन पूर्णांक असणे आवश्यक आहे, मिळाले: {{limit}}',
  invalid_amount:
    'amount हे limit पेक्षा जास्त नसलेले धन पूर्णांक असणे आवश्यक आहे, मिळाले: {{amount}}',
  invalid_window: 'window.duration धन कालावधी असणे आवश्यक आहे, मिळाले: {{duration}}',
  invalid_time_zone: 'window.timeZone वैध IANA वेळ क्षेत्र नाही, मिळाले: {{timeZone}}',
  atomic_payload_invalid: 'कोट्याच्या अणु स्क्रिप्टने असा निकाल दिला जो वाचता येत नाही',
});
