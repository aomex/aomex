import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** fr-FR */
export default I18n.satisfies(zh).define({
  services_destroying:
    'Les services sont en cours d’arrêt ; impossible de charger «{{key}}»',
  invalid_service_export:
    'combineServices["{{key}}"] : une classe Service, un export default ou un module avec exactement une classe Service est requis',
});
