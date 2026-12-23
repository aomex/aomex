import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** it-IT */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Dimensione in byte non valida: {{value}}',
  invalid_duration: 'Durata non valida: {{value}}',
  missing_env: 'Variabile di ambiente mancante: {{name}}',
  locale_missing_default_export: 'Il pacchetto di lingua non ha default export: {{file}}',
  locale_invalid_file: 'Nome file del pacchetto di lingua non valido: {{file}}',
});
