import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** ru-RU */
export default I18n.satisfies(zh).define({
  services_destroying: 'Сервисы останавливаются; невозможно загрузить «{{key}}»',
  invalid_service_export:
    'combineServices["{{key}}"]: нужен класс Service, default-экспорт или модуль ровно с одним классом Service',
});
