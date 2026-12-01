import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** cs-CZ */
export default I18n.satisfies(zh).define({
  services_destroying: 'Služby se vypínají, nelze načíst „{{key}}“',
  invalid_service_export:
    'combineServices["{{key}}"]: je vyžadována třída Service, default export nebo modul s právě jednou třídou Service',
});
