import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** et-EE */
export default I18n.satisfies(zh).define({
  services_destroying: 'Teenuseid peatatakse; „{{key}}“ ei saa laadida',
  invalid_service_export:
    'combineServices["{{key}}"]: vaja on Service-klassi, default eksporti või moodulit täpselt ühe Service-klassiga',
});
