import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** ne-NP */
export default I18n.satisfies(zh).define({
  services_destroying: 'सेवाहरू बन्द हुँदै छन्; «{{key}}» लोड गर्न सकिँदैन',
  invalid_service_export:
    'combineServices["{{key}}"]: Service वर्ग, default निर्यात, वा ठीक एक Service वर्ग निर्यात गर्ने मोड्युल आवश्यक छ',
});
