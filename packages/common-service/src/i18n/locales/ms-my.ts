import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** ms-MY */
export default I18n.satisfies(zh).define({
  services_destroying: 'Perkhidmatan sedang ditutup; tidak dapat memuatkan «{{key}}»',
  invalid_service_export:
    'combineServices["{{key}}"]: memerlukan kelas Service, eksport default, atau modul dengan tepat satu kelas Service',
});
