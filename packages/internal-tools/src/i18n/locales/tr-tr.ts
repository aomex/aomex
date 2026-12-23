import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** tr-TR */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Geçersiz bayt boyutu: {{value}}',
  invalid_duration: 'Geçersiz süre: {{value}}',
  missing_env: 'Eksik ortam değişkeni: {{name}}',
  locale_missing_default_export: 'Dil paketinde default export yok: {{file}}',
  locale_invalid_file: 'Geçersiz dil paketi dosya adı: {{file}}',
});
