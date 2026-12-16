import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kk-kz */
export default I18n.satisfies(zh).define({
  empty_key: 'key бос болмауы керек',
  invalid_limit: 'limit оң бүтін сан болуы керек, алынды: {{limit}}',
  invalid_amount:
    'amount limit-тен аспайтын оң бүтін сан болуы керек, алынды: {{amount}}',
  invalid_window: 'window.duration оң ұзақтық болуы керек, алынды: {{duration}}',
  invalid_time_zone:
    'window.timeZone жарамды IANA уақыт белдеуі емес, алынды: {{timeZone}}',
  atomic_payload_invalid: 'Квотаның атомдық скрипті талдауға келмейтін нәтиже қайтарды',
});
