import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** tk-tm */
export default I18n.satisfies(zh).define({
  empty_key: 'key boş bolmaly däl',
  invalid_limit: 'limit oňyn bitewi san bolmaly, alyndy: {{limit}}',
  invalid_window: 'window.duration oňyn dowamlylyk bolmaly, alyndy: {{duration}}',
  invalid_lockout: 'lockout oňyn dowamlylyk bolmaly, alyndy: {{lockout}}',
  invalid_window_mode: 'window.mode fixed ýa-da sliding bolmaly, alyndy: {{mode}}',
  atomic_payload_invalid:
    'Synanyşyk çäginiň atom skripti seljerip bolmaýan netije gaýtardy',
});
