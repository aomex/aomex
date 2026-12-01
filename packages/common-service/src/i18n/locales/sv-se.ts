import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** sv-SE */
export default I18n.satisfies(zh).define({
  services_destroying: 'Tjänsterna stängs ner; kan inte läsa in ”{{key}}”',
  invalid_service_export:
    'combineServices["{{key}}"]: en Service-klass, en default-export eller en modul med exakt en Service-klass krävs',
});
