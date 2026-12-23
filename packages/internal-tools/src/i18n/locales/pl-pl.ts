import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** pl-PL */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Nieprawidłowy rozmiar w bajtach: {{value}}',
  invalid_duration: 'Nieprawidłowy czas trwania: {{value}}',
  missing_env: 'Brakująca zmienna środowiskowa: {{name}}',
  locale_missing_default_export: 'Pakiet językowy nie ma default export: {{file}}',
  locale_invalid_file: 'Nieprawidłowa nazwa pliku pakietu językowego: {{file}}',
});
