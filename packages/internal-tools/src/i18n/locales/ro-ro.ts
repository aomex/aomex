import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** ro-RO */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Dimensiune în octeți nevalidă: {{value}}',
  invalid_duration: 'Durată nevalidă: {{value}}',
  missing_env: 'Variabilă de mediu lipsă: {{name}}',
});
