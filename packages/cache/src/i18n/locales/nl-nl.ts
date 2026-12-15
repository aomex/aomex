import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** nl-NL */
export default I18n.satisfies(zh).define({
  wrong_type: 'Waarde is van het verkeerde type',
  not_integer: 'waarde is geen geheel getal',
  single_flight_no_result: 'singleFlight heeft geen gedeeld resultaat verkregen',
  atomic_keys_mismatch:
    'Het aantal sleutels dat het atomaire script heeft opgegeven, komt niet overeen met het doorgegeven aantal, opgegeven {{expected}}, werkelijk {{actual}}',
  atomic_key_not_allowed:
    'Het atomaire script verbiedt toegang tot een niet-opgegeven sleutel: {{key}}',
  atomic_num_keys_invalid:
    'numKeys van het atomaire script moet een niet-negatief geheel getal zijn, ontvangen: {{numKeys}}',
  atomic_result_invalid: 'Het atomaire script moet een tekenreeks teruggeven',
  atomic_flow_empty_steps: 'steps van de atomaire stroom mag niet leeg zijn',
  atomic_flow_bad_key:
    'De KEYS-index van de atomaire stroom is ongeldig: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'De ARGV-index van de atomaire stroom is ongeldig: {{argv}}',
  atomic_flow_bad_ref: 'De ref-naam van de atomaire stroom is ongeldig: {{ref}}',
  atomic_flow_missing_ref: 'De atomaire stroom gebruikte een ref zonder waarde: {{ref}}',
  atomic_flow_no_return: 'De atomaire stroom heeft return niet uitgevoerd',
  atomic_flow_bad_number:
    'De atomaire stroom kwam een waarde tegen die niet als eindig getal kan worden gebruikt: {{value}}',
  atomic_flow_bad_px:
    'De vervaltijd van de atomaire stroom moet een positief geheel getal in milliseconden zijn, ontvangen: {{px}}',
  atomic_flow_bad_rank:
    'De index van de gesorteerde verzameling van de atomaire stroom moet een geheel getal zijn, ontvangen: {{rank}}',
  atomic_flow_empty_cond:
    'De and/or-voorwaarde van de atomaire stroom mag niet leeg zijn',
  atomic_flow_duplicate_key: 'De sleutelnaam van de atomaire stroom is dubbel: {{name}}',
  atomic_flow_unknown_key:
    'De atomaire stroom gebruikte een niet-opgegeven sleutelnaam: {{name}}',
  atomic_flow_empty_key_name: 'De sleutelnaam van de atomaire stroom mag niet leeg zijn',
  atomic_key_missing: 'De atomaire stroom mist de sleutel: {{name}}',
  atomic_flow_duplicate_argv:
    'De parameternaam van de atomaire stroom is dubbel: {{name}}',
  atomic_flow_unknown_argv:
    'De atomaire stroom gebruikte een niet-opgegeven parameternaam: {{name}}',
  atomic_flow_empty_argv_name:
    'De parameternaam van de atomaire stroom mag niet leeg zijn',
  atomic_argv_missing: 'De atomaire stroom mist de parameter: {{name}}',
});
