import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** sr-RS */
export default I18n.satisfies(zh).define({
  services_destroying: 'Услуге се заустављају; није могуће учитати „{{key}}“',
  invalid_service_export:
    'combineServices["{{key}}"]: потребна је класа Service, default извоз или модул са тачно једном класом Service',
});
