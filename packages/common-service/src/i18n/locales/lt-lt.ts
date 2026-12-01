import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** lt-LT */
export default I18n.satisfies(zh).define({
  services_destroying: 'Paslaugos stabdomos; negalima įkelti „{{key}}“',
  invalid_service_export:
    'combineServices["{{key}}"]: reikalinga Service klasė, default eksportas arba modulis su lygiai viena Service klase',
});
