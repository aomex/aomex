import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** es-ES */
export default I18n.satisfies(zh).define({
  wrong_type: 'El valor es de tipo incorrecto.',
  not_integer: 'el valor no es un número entero',
  single_flight_no_result: 'singleFlight no obtuvo un resultado compartido',
  atomic_keys_mismatch:
    'El número de claves declarado por el script atómico no coincide con el recibido, declarado {{expected}}, real {{actual}}',
  atomic_key_not_allowed:
    'El script atómico prohíbe acceder a una clave no declarada: {{key}}',
  atomic_num_keys_invalid:
    'numKeys del script atómico debe ser un entero no negativo, recibido: {{numKeys}}',
  atomic_result_invalid: 'El script atómico debe devolver una cadena',
  atomic_flow_empty_steps: 'steps del flujo atómico no puede estar vacío',
  atomic_flow_bad_key:
    'El índice KEYS del flujo atómico no es válido: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'El índice ARGV del flujo atómico no es válido: {{argv}}',
  atomic_flow_bad_ref: 'El nombre ref del flujo atómico no es válido: {{ref}}',
  atomic_flow_missing_ref: 'El flujo atómico usó un ref sin asignar: {{ref}}',
  atomic_flow_no_return: 'El flujo atómico no ejecutó return',
  atomic_flow_bad_number:
    'El flujo atómico encontró un valor que no se puede usar como número finito: {{value}}',
  atomic_flow_bad_px:
    'El vencimiento del flujo atómico debe ser un entero positivo en milisegundos, recibido: {{px}}',
  atomic_flow_bad_rank:
    'El índice del conjunto ordenado del flujo atómico debe ser un entero, recibido: {{rank}}',
  atomic_flow_empty_cond: 'La condición and/or del flujo atómico no puede estar vacía',
  atomic_flow_duplicate_key:
    'El nombre de clave del flujo atómico está repetido: {{name}}',
  atomic_flow_unknown_key:
    'El flujo atómico usó un nombre de clave no declarado: {{name}}',
  atomic_flow_empty_key_name: 'El nombre de clave del flujo atómico no puede estar vacío',
  atomic_key_missing: 'Al flujo atómico le falta la clave: {{name}}',
  atomic_flow_duplicate_argv:
    'El nombre de parámetro del flujo atómico está repetido: {{name}}',
  atomic_flow_unknown_argv:
    'El flujo atómico usó un nombre de parámetro no declarado: {{name}}',
  atomic_flow_empty_argv_name:
    'El nombre de parámetro del flujo atómico no puede estar vacío',
  atomic_argv_missing: 'Al flujo atómico le falta el parámetro: {{name}}',
});
