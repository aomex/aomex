import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** pl-PL */
export default I18n.satisfies(zh).define({
  services_destroying: 'Usługi są zamykane; nie można załadować „{{key}}”',
  invalid_service_export:
    'combineServices["{{key}}"]: wymagana jest klasa Service, eksport default lub moduł z dokładnie jedną klasą Service',
});
