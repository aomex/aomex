import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** nl-nl */
export default I18n.satisfies(zh).define({
  empty_key: 'key mag niet leeg zijn',
  invalid_limit: 'limit moet een positief geheel getal zijn, ontvangen: {{limit}}',
  invalid_window: 'window.duration moet een positieve duur zijn, ontvangen: {{duration}}',
  invalid_lockout: 'lockout moet een positieve duur zijn, ontvangen: {{lockout}}',
  invalid_window_mode: 'window.mode moet fixed of sliding zijn, ontvangen: {{mode}}',
  atomic_payload_invalid:
    'Het atomaire script van de pogingenlimiet gaf een resultaat terug dat niet kan worden verwerkt',
});
