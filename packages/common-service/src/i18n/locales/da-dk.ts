import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** da-DK */
export default I18n.satisfies(zh).define({
  services_destroying: 'Tjenester er ved at lukke ned; kan ikke indlæse „{{key}}“',
  invalid_service_export:
    'combineServices["{{key}}"]: forventer en Service-klasse, et default-eksport eller et modul med præcis én Service-klasse',
});
