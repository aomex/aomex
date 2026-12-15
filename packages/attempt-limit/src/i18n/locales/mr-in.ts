import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mr-in */
export default I18n.satisfies(zh).define({
  empty_key: 'key रिकामे असू शकत नाही',
  invalid_limit: 'limit धन पूर्णांक असणे आवश्यक आहे, मिळाले: {{limit}}',
  invalid_window: 'window.duration धन कालावधी असणे आवश्यक आहे, मिळाले: {{duration}}',
  invalid_lockout: 'lockout धन कालावधी असणे आवश्यक आहे, मिळाले: {{lockout}}',
  invalid_window_mode: 'window.mode fixed किंवा sliding असणे आवश्यक आहे, मिळाले: {{mode}}',
  atomic_payload_invalid: 'प्रयत्न मर्यादेच्या अणु स्क्रिप्टने असा निकाल दिला जो वाचता येत नाही',
});
