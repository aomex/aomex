import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** it-it */
export default I18n.satisfies(zh).define({
  empty_key: 'key non può essere vuoto',
  invalid_limit: 'limit deve essere un intero positivo, ricevuto: {{limit}}',
  invalid_window:
    'window.duration deve essere una durata positiva, ricevuto: {{duration}}',
  invalid_lockout: 'lockout deve essere una durata positiva, ricevuto: {{lockout}}',
  invalid_window_mode: 'window.mode deve essere fixed o sliding, ricevuto: {{mode}}',
  atomic_payload_invalid:
    'Lo script atomico del limite di tentativi ha restituito un risultato che non può essere analizzato',
});
