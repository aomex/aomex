import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** eu-ES */
export default I18n.satisfies(zh).define({
  services_destroying: 'Zerbitzuak ixteko prozesuan daude; ezin da «{{key}}» kargatu',
  invalid_service_export:
    'combineServices["{{key}}"]: Service klasea, default esportazioa edo Service klase bakarra esportatzen duen modulua behar da',
});
