import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** es-ES */
export default I18n.satisfies(zh).define({
  services_destroying: 'Los servicios se están deteniendo; no se puede cargar «{{key}}»',
  invalid_service_export:
    'combineServices["{{key}}"]: se requiere una clase Service, una exportación default o un módulo con exactamente una clase Service',
});
