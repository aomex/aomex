import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** hi-IN */
export default I18n.satisfies(zh).define({
  services_destroying: 'सेवाएँ बंद हो रही हैं; «{{key}}» लोड नहीं किया जा सकता',
  invalid_service_export:
    'combineServices["{{key}}"]: Service क्लास, default एक्सपोर्ट, या ठीक एक Service क्लास निर्यात करने वाला मॉड्यूल आवश्यक है',
});
