import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** ro-RO */
export default I18n.satisfies(zh).define({
  services_destroying: 'Serviciile se opresc; nu se poate încărca «{{key}}»',
  invalid_service_export:
    'combineServices["{{key}}"]: este necesară o clasă Service, un export default sau un modul cu exact o clasă Service',
});
