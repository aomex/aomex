import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ca-ES */
export default I18n.satisfies(zh).define({
  wrong_type: 'El valor és de tipus incorrecte',
  not_integer: 'el valor no és un nombre enter',
  single_flight_no_result: 'singleFlight no ha obtingut un resultat compartit',
  atomic_keys_mismatch:
    "El nombre de claus declarat per l'script atòmic no coincideix amb el rebut, declarat {{expected}}, real {{actual}}",
  atomic_key_not_allowed:
    "L'script atòmic prohibeix accedir a una clau no declarada: {{key}}",
  atomic_num_keys_invalid:
    "El numKeys de l'script atòmic ha de ser un enter no negatiu, rebut: {{numKeys}}",
  atomic_result_invalid: "L'script atòmic ha de retornar una cadena",
  atomic_flow_empty_steps: 'Els steps del flux atòmic no poden ser buits',
  atomic_flow_bad_key:
    "L'índex KEYS del flux atòmic no és vàlid: {{key}} (numKeys={{numKeys}})",
  atomic_flow_bad_argv: "L'índex ARGV del flux atòmic no és vàlid: {{argv}}",
  atomic_flow_bad_ref: 'El nom ref del flux atòmic no és vàlid: {{ref}}',
  atomic_flow_missing_ref: 'El flux atòmic ha utilitzat un ref sense assignar: {{ref}}',
  atomic_flow_no_return: 'El flux atòmic no ha executat return',
  atomic_flow_bad_number:
    'El flux atòmic ha trobat un valor que no es pot utilitzar com a nombre finit: {{value}}',
  atomic_flow_bad_px:
    'El venciment del flux atòmic ha de ser un enter positiu en mil·lisegons, rebut: {{px}}',
  atomic_flow_bad_rank:
    "L'índex del conjunt ordenat del flux atòmic ha de ser un enter, rebut: {{rank}}",
  atomic_flow_empty_cond: 'La condició and/or del flux atòmic no pot ser buida',
  atomic_flow_duplicate_key: 'El nom de clau del flux atòmic està duplicat: {{name}}',
  atomic_flow_unknown_key:
    'El flux atòmic ha utilitzat un nom de clau no declarat: {{name}}',
  atomic_flow_empty_key_name: 'El nom de clau del flux atòmic no pot ser buit',
  atomic_key_missing: 'Al flux atòmic li falta la clau: {{name}}',
  atomic_flow_duplicate_argv:
    'El nom de paràmetre del flux atòmic està duplicat: {{name}}',
  atomic_flow_unknown_argv:
    'El flux atòmic ha utilitzat un nom de paràmetre no declarat: {{name}}',
  atomic_flow_empty_argv_name: 'El nom de paràmetre del flux atòmic no pot ser buit',
  atomic_argv_missing: 'Al flux atòmic li falta el paràmetre: {{name}}',
});
