import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** gl-ES */
export default I18n.satisfies(zh).define({
  services_destroying: 'Os servizos están a deterse; non se pode cargar «{{key}}»',
  invalid_service_export:
    'combineServices["{{key}}"]: requírese unha clase Service, unha exportación default ou un módulo cunha única clase Service',
});
