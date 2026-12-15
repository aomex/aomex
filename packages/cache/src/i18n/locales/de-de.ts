import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** de-DE */
export default I18n.satisfies(zh).define({
  wrong_type: 'Der Wert ist vom falschen Typ',
  not_integer: 'Der Wert ist keine ganze Zahl',
  single_flight_no_result: 'singleFlight hat kein gemeinsames Ergebnis erhalten',
  atomic_keys_mismatch:
    'Die vom atomaren Skript deklarierte Schlüsselanzahl stimmt nicht mit der übergebenen überein, deklariert {{expected}}, tatsächlich {{actual}}',
  atomic_key_not_allowed:
    'Das atomare Skript darf nicht auf einen nicht deklarierten Schlüssel zugreifen: {{key}}',
  atomic_num_keys_invalid:
    'numKeys des atomaren Skripts muss eine nichtnegative ganze Zahl sein, erhalten: {{numKeys}}',
  atomic_result_invalid: 'Das atomare Skript muss eine Zeichenkette zurückgeben',
  atomic_flow_empty_steps: 'Die steps des atomaren Ablaufs dürfen nicht leer sein',
  atomic_flow_bad_key:
    'Der KEYS-Index des atomaren Ablaufs ist ungültig: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Der ARGV-Index des atomaren Ablaufs ist ungültig: {{argv}}',
  atomic_flow_bad_ref: 'Der ref-Name des atomaren Ablaufs ist ungültig: {{ref}}',
  atomic_flow_missing_ref:
    'Der atomare Ablauf hat ein nicht zugewiesenes ref verwendet: {{ref}}',
  atomic_flow_no_return: 'Der atomare Ablauf hat return nicht ausgeführt',
  atomic_flow_bad_number:
    'Der atomare Ablauf hat einen Wert erhalten, der sich nicht als endliche Zahl verwenden lässt: {{value}}',
  atomic_flow_bad_px:
    'Die Gültigkeitsdauer des atomaren Ablaufs muss eine positive ganze Zahl in Millisekunden sein, erhalten: {{px}}',
  atomic_flow_bad_rank:
    'Der Index der sortierten Menge des atomaren Ablaufs muss eine ganze Zahl sein, erhalten: {{rank}}',
  atomic_flow_empty_cond:
    'Die and/or-Bedingung des atomaren Ablaufs darf nicht leer sein',
  atomic_flow_duplicate_key:
    'Der Schlüsselname des atomaren Ablaufs ist doppelt vorhanden: {{name}}',
  atomic_flow_unknown_key:
    'Der atomare Ablauf hat einen nicht deklarierten Schlüsselnamen verwendet: {{name}}',
  atomic_flow_empty_key_name:
    'Der Schlüsselname des atomaren Ablaufs darf nicht leer sein',
  atomic_key_missing: 'Dem atomaren Ablauf fehlt der Schlüssel: {{name}}',
  atomic_flow_duplicate_argv:
    'Der Parametername des atomaren Ablaufs ist doppelt vorhanden: {{name}}',
  atomic_flow_unknown_argv:
    'Der atomare Ablauf hat einen nicht deklarierten Parameternamen verwendet: {{name}}',
  atomic_flow_empty_argv_name:
    'Der Parametername des atomaren Ablaufs darf nicht leer sein',
  atomic_argv_missing: 'Dem atomaren Ablauf fehlt der Parameter: {{name}}',
});
