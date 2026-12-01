import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** tr-TR */
export default I18n.satisfies(zh).define({
  services_destroying: 'Hizmetler kapatılıyor; «{{key}}» yüklenemiyor',
  invalid_service_export:
    'combineServices["{{key}}"]: bir Service sınıfı, bir default dışa aktarımı veya tam olarak bir Service sınıfı dışa aktaran bir modül gerekli',
});
