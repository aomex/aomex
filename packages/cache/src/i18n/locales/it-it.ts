import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** it-IT */
export default I18n.satisfies(zh).define({
  wrong_type: 'Il valore è di tipo errato',
  not_integer: 'il valore non è un numero intero',
  single_flight_no_result: 'singleFlight non ha ottenuto un risultato condiviso',
  atomic_keys_mismatch:
    'Il numero di chiavi dichiarato dallo script atomico non coincide con quello fornito, dichiarato {{expected}}, effettivo {{actual}}',
  atomic_key_not_allowed:
    "Lo script atomico vieta l'accesso a una chiave non dichiarata: {{key}}",
  atomic_num_keys_invalid:
    'numKeys dello script atomico deve essere un intero non negativo, ricevuto: {{numKeys}}',
  atomic_result_invalid: 'Lo script atomico deve restituire una stringa',
  atomic_flow_empty_steps: 'steps del flusso atomico non può essere vuoto',
  atomic_flow_bad_key:
    "L'indice KEYS del flusso atomico non è valido: {{key}} (numKeys={{numKeys}})",
  atomic_flow_bad_argv: "L'indice ARGV del flusso atomico non è valido: {{argv}}",
  atomic_flow_bad_ref: 'Il nome ref del flusso atomico non è valido: {{ref}}',
  atomic_flow_missing_ref: 'Il flusso atomico ha usato un ref non assegnato: {{ref}}',
  atomic_flow_no_return: 'Il flusso atomico non ha eseguito return',
  atomic_flow_bad_number:
    'Il flusso atomico ha incontrato un valore che non può essere usato come numero finito: {{value}}',
  atomic_flow_bad_px:
    'La scadenza del flusso atomico deve essere un intero positivo in millisecondi, ricevuto: {{px}}',
  atomic_flow_bad_rank:
    "L'indice dell'insieme ordinato del flusso atomico deve essere un intero, ricevuto: {{rank}}",
  atomic_flow_empty_cond: 'La condizione and/or del flusso atomico non può essere vuota',
  atomic_flow_duplicate_key:
    'Il nome della chiave del flusso atomico è duplicato: {{name}}',
  atomic_flow_unknown_key:
    'Il flusso atomico ha usato un nome di chiave non dichiarato: {{name}}',
  atomic_flow_empty_key_name:
    'Il nome della chiave del flusso atomico non può essere vuoto',
  atomic_key_missing: 'Al flusso atomico manca la chiave: {{name}}',
  atomic_flow_duplicate_argv:
    'Il nome del parametro del flusso atomico è duplicato: {{name}}',
  atomic_flow_unknown_argv:
    'Il flusso atomico ha usato un nome di parametro non dichiarato: {{name}}',
  atomic_flow_empty_argv_name:
    'Il nome del parametro del flusso atomico non può essere vuoto',
  atomic_argv_missing: 'Al flusso atomico manca il parametro: {{name}}',
});
