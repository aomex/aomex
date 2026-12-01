import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** ca-ES */
export default I18n.satisfies(zh).define({
  services_destroying: 'Els serveis s’estan aturant; no es pot carregar «{{key}}»',
  invalid_service_export:
    'combineServices["{{key}}"]: cal una classe Service, una exportació default o un mòdul amb exactament una classe Service',
});
