import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sk-sk */
export default I18n.satisfies(zh).define({
  empty_key: 'key nesmie byť prázdny',
  invalid_limit: 'limit musí byť kladné celé číslo, prijaté: {{limit}}',
  invalid_window: 'window.duration musí byť kladné trvanie, prijaté: {{duration}}',
  invalid_lockout: 'lockout musí byť kladné trvanie, prijaté: {{lockout}}',
  invalid_window_mode: 'window.mode musí byť fixed alebo sliding, prijaté: {{mode}}',
  atomic_payload_invalid:
    'Atomický skript obmedzenia pokusov vrátil výsledok, ktorý sa nedá rozobrať',
});
