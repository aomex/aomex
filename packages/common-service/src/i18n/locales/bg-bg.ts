import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** bg-BG */
export default I18n.satisfies(zh).define({
  services_destroying: 'Услугите се спират, „{{key}}“ не може да бъде зареден',
  invalid_service_export:
    'combineServices["{{key}}"]: необходим е клас Service, default експорт или модул с точно един клас Service',
});
