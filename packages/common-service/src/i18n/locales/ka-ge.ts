import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** ka-GE */
export default I18n.satisfies(zh).define({
  services_destroying: 'სერვისები იხურება; «{{key}}»-ის ჩატვირთვა შეუძლებელია',
  invalid_service_export:
    'combineServices["{{key}}"]: საჭიროა Service კლასი, default ექსპორტი ან მოდული ზუსტად ერთი Service კლასით',
});
