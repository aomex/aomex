import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** az-az */
export default I18n.satisfies(zh).define({
  empty_key: 'key boş ola bilməz',
  invalid_limit: 'limit müsbət tam ədəd olmalıdır, alındı: {{limit}}',
  invalid_window: 'window.duration müsbət müddət olmalıdır, alındı: {{duration}}',
  invalid_lockout: 'lockout müsbət müddət olmalıdır, alındı: {{lockout}}',
  invalid_window_mode: 'window.mode fixed və ya sliding olmalıdır, alındı: {{mode}}',
  atomic_payload_invalid:
    'Cəhd məhdudiyyətinin atom skripti təhlil edilə bilməyən nəticə qaytardı',
});
