import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** bn-BD */
export default I18n.satisfies(zh).define({
  services_destroying: 'সার্ভিস বন্ধ হচ্ছে, «{{key}}» লোড করা যাচ্ছে না',
  invalid_service_export:
    'combineServices["{{key}}"]: Service ক্লাস, default এক্সপোর্ট, অথবা ঠিক একটি Service ক্লাস এক্সপোর্ট করা মডিউল প্রয়োজন',
});
