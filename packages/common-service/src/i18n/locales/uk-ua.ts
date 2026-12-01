import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** uk-UA */
export default I18n.satisfies(zh).define({
  services_destroying: 'Сервіси зупиняються; неможливо завантажити «{{key}}»',
  invalid_service_export:
    'combineServices["{{key}}"]: потрібен клас Service, default-експорт або модуль рівно з одним класом Service',
});
