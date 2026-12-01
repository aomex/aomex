import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** nb-NO */
export default I18n.satisfies(zh).define({
  services_destroying: 'Tjenestene stenges ned; kan ikke laste «{{key}}»',
  invalid_service_export:
    'combineServices["{{key}}"]: forventer en Service-klasse, en default-eksport eller en modul med nøyaktig én Service-klasse',
});
