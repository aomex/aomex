import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** mk-MK */
export default I18n.satisfies(zh).define({
  services_destroying: 'Услугите се исклучуваат; „{{key}}“ не може да се вчита',
  invalid_service_export:
    'combineServices["{{key}}"]: потребна е класа Service, default извоз или модул со точно една класа Service',
});
