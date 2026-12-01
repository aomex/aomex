import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

export const en = I18n.satisfies(zh).define({
  services_destroying: 'Services are shutting down; cannot load "{{key}}"',
  invalid_service_export:
    'combineServices["{{key}}"]: expected a Service class, a default export, or a module with exactly one Service class',
});
