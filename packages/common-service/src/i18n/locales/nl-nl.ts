import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** nl-NL */
export default I18n.satisfies(zh).define({
  services_destroying: 'Services worden afgesloten; «{{key}}» kan niet worden geladen',
  invalid_service_export:
    'combineServices["{{key}}"]: er is een Service-klasse, een default-export of een module met precies één Service-klasse vereist',
});
