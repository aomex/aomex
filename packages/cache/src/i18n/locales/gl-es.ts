import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** gl-ES */
export default I18n.satisfies(zh).define({
  wrong_type: 'O valor é de tipo incorrecto',
  not_integer: 'valor non é un número enteiro',
  single_flight_no_result: 'singleFlight non obteve un resultado compartido',
  atomic_keys_mismatch:
    'O número de claves declarado polo script atómico non coincide co recibido, declarado {{expected}}, real {{actual}}',
  atomic_key_not_allowed:
    'O script atómico prohibe acceder a unha clave non declarada: {{key}}',
  atomic_num_keys_invalid:
    'numKeys do script atómico debe ser un enteiro non negativo, recibido: {{numKeys}}',
  atomic_result_invalid: 'O script atómico debe devolver unha cadea',
  atomic_flow_empty_steps: 'steps do fluxo atómico non pode estar baleiro',
  atomic_flow_bad_key:
    'O índice KEYS do fluxo atómico non é válido: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'O índice ARGV do fluxo atómico non é válido: {{argv}}',
  atomic_flow_bad_ref: 'O nome ref do fluxo atómico non é válido: {{ref}}',
  atomic_flow_missing_ref: 'O fluxo atómico usou un ref sen asignar: {{ref}}',
  atomic_flow_no_return: 'O fluxo atómico non executou return',
  atomic_flow_bad_number:
    'O fluxo atómico atopou un valor que non se pode usar como número finito: {{value}}',
  atomic_flow_bad_px:
    'A caducidade do fluxo atómico debe ser un enteiro positivo en milisegundos, recibido: {{px}}',
  atomic_flow_bad_rank:
    'O índice do conxunto ordenado do fluxo atómico debe ser un enteiro, recibido: {{rank}}',
  atomic_flow_empty_cond: 'A condición and/or do fluxo atómico non pode estar baleira',
  atomic_flow_duplicate_key: 'O nome de clave do fluxo atómico está repetido: {{name}}',
  atomic_flow_unknown_key:
    'O fluxo atómico usou un nome de clave non declarado: {{name}}',
  atomic_flow_empty_key_name: 'O nome de clave do fluxo atómico non pode estar baleiro',
  atomic_key_missing: 'Fáltalle a clave ao fluxo atómico: {{name}}',
  atomic_flow_duplicate_argv:
    'O nome de parámetro do fluxo atómico está repetido: {{name}}',
  atomic_flow_unknown_argv:
    'O fluxo atómico usou un nome de parámetro non declarado: {{name}}',
  atomic_flow_empty_argv_name:
    'O nome de parámetro do fluxo atómico non pode estar baleiro',
  atomic_argv_missing: 'Fáltalle o parámetro ao fluxo atómico: {{name}}',
});
