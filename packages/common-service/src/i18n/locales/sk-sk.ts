import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** sk-SK */
export default I18n.satisfies(zh).define({
  services_destroying: 'Služby sa vypínajú; nie je možné načítať „{{key}}“',
  invalid_service_export:
    'combineServices["{{key}}"]: vyžaduje sa trieda Service, default export alebo modul s práve jednou triedou Service',
});
