import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** cs-cz */
export default I18n.satisfies(zh).define({
  empty_key: 'key nesmí být prázdný',
  invalid_limit: 'limit musí být kladné celé číslo, obdrženo: {{limit}}',
  invalid_window: 'window.duration musí být kladná doba trvání, obdrženo: {{duration}}',
  invalid_lockout: 'lockout musí být kladná doba trvání, obdrženo: {{lockout}}',
  invalid_window_mode: 'window.mode musí být fixed nebo sliding, obdrženo: {{mode}}',
  atomic_payload_invalid:
    'Atomický skript omezení pokusů vrátil výsledek, který nelze rozebrat',
});
