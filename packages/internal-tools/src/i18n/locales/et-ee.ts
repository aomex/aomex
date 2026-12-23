import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** et-EE */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Sobimatu baidimõõt: {{value}}',
  invalid_duration: 'Sobimatu kestus: {{value}}',
  missing_env: 'Puuduv keskkonnamuutuja: {{name}}',
  locale_missing_default_export: 'Keelepaketil puudub default export: {{file}}',
  locale_invalid_file: 'Vigane keelepaketi failinimi: {{file}}',
});
