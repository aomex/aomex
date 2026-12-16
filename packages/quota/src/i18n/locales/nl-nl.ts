import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** nl-nl */
export default I18n.satisfies(zh).define({
  empty_key: 'key mag niet leeg zijn',
  invalid_limit: 'limit moet een positief geheel getal zijn, ontvangen: {{limit}}',
  invalid_amount:
    'amount moet een positief geheel getal zijn dat limit niet overschrijdt, ontvangen: {{amount}}',
  invalid_window: 'window.duration moet een positieve duur zijn, ontvangen: {{duration}}',
  invalid_time_zone:
    'window.timeZone is geen geldige IANA-tijdzone, ontvangen: {{timeZone}}',
  atomic_payload_invalid:
    'Het atomaire quotascript heeft een resultaat teruggegeven dat niet te ontleden is',
});
