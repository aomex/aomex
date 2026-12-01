import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** fi-FI */
export default I18n.satisfies(zh).define({
  services_destroying: 'Palveluita suljetaan; «{{key}}» ei voida ladata',
  invalid_service_export:
    'combineServices["{{key}}"]: tarvitaan Service-luokka, default-vienti tai moduuli, jossa on tasan yksi Service-luokka',
});
