import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** be-BY */
export default I18n.satisfies(zh).define({
  services_destroying: 'Сэрвісы спыняюцца, немагчыма загрузіць «{{key}}»',
  invalid_service_export:
    'combineServices["{{key}}"]: патрэбен клас Service, default-экспарт або модуль з роўна адным класам Service',
});
