import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** hu-HU */
export default I18n.satisfies(zh).define({
  services_destroying: 'A szolgáltatások leállnak; a(z) „{{key}}” nem tölthető be',
  invalid_service_export:
    'combineServices["{{key}}"]: Service osztály, default export vagy pontosan egy Service osztályt exportáló modul szükséges',
});
