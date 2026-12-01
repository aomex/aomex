import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** pt-PT */
export default I18n.satisfies(zh).define({
  services_destroying:
    'Os serviços estão a ser encerrados; não é possível carregar «{{key}}»',
  invalid_service_export:
    'combineServices["{{key}}"]: é necessária uma classe Service, uma exportação default ou um módulo com exatamente uma classe Service',
});
