import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** mr-IN */
export default I18n.satisfies(zh).define({
  services_destroying: 'सेवा बंद होत आहेत; «{{key}}» लोड करता येत नाही',
  invalid_service_export:
    'combineServices["{{key}}"]: Service वर्ग, default निर्यात किंवा नेमका एक Service वर्ग निर्यात करणारे मॉड्यूल आवश्यक आहे',
});
