import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** ro-RO */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Dimensiune în octeți nevalidă: {{value}}',
  invalid_duration: 'Durată nevalidă: {{value}}',
  missing_env: 'Variabilă de mediu lipsă: {{name}}',
  locale_missing_default_export: 'Pachetul de limbă nu are default export: {{file}}',
  locale_invalid_file: 'Nume de fișier de pachet de limbă nevalid: {{file}}',
});
