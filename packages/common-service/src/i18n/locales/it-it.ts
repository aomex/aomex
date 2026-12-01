import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** it-IT */
export default I18n.satisfies(zh).define({
  services_destroying: 'I servizi si stanno arrestando; impossibile caricare «{{key}}»',
  invalid_service_export:
    'combineServices["{{key}}"]: è richiesta una classe Service, un export default o un modulo con esattamente una classe Service',
});
