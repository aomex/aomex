import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kk-kz */
export default I18n.satisfies(zh).define({
  empty_key: 'key бос болмауы керек',
  invalid_limit: 'limit оң бүтін сан болуы керек, алынды: {{limit}}',
  invalid_window: 'window.duration оң ұзақтық болуы керек, алынды: {{duration}}',
  invalid_lockout: 'lockout оң ұзақтық болуы керек, алынды: {{lockout}}',
  invalid_window_mode: 'window.mode fixed немесе sliding болуы керек, алынды: {{mode}}',
  atomic_payload_invalid:
    'Әрекет шектеуінің атомдық скрипті талдауға болмайтын нәтиже қайтарды',
});
