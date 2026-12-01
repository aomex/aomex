import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** sl-SI */
export default I18n.satisfies(zh).define({
  services_destroying: 'Storitve se ustavljajo; ni mogoče naložiti »{{key}}«',
  invalid_service_export:
    'combineServices["{{key}}"]: zahtevan je razred Service, default izvoz ali modul z natanko enim razredom Service',
});
