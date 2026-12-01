import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** de-DE */
export default I18n.satisfies(zh).define({
  services_destroying:
    'Dienste werden heruntergefahren; „{{key}}“ kann nicht geladen werden',
  invalid_service_export:
    'combineServices["{{key}}"]: erwartet eine Service-Klasse, einen default-Export oder ein Modul mit genau einer Service-Klasse',
});
