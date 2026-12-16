import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** tk-tm */
export default I18n.satisfies(zh).define({
  empty_key: 'key boş bolmaly däl',
  invalid_limit: 'limit oňyn bitin san bolmaly, alnan: {{limit}}',
  invalid_amount:
    'amount limit-den uly bolmadyk oňyn bitin san bolmaly, alnan: {{amount}}',
  invalid_window: 'window.duration oňyn dowamlylyk bolmaly, alnan: {{duration}}',
  invalid_time_zone: 'window.timeZone dogry IANA wagt guşagy däl, alnan: {{timeZone}}',
  atomic_payload_invalid: 'Kwota atom skripti derňäp bolmaýan netije gaýtardy',
});
