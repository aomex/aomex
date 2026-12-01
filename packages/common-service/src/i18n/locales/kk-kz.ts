import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** kk-KZ */
export default I18n.satisfies(zh).define({
  services_destroying: 'Қызметтер тоқтатылуда; «{{key}}» жүктелмейді',
  invalid_service_export:
    'combineServices["{{key}}"]: Service сыныбы, default экспорт немесе дәл бір Service сыныбын экспорттайтын модуль қажет',
});
