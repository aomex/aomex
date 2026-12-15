import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pt-PT */
export default I18n.satisfies(zh).define({
  wrong_type: 'O valor é do tipo incorreto',
  not_integer: 'o valor não é um número inteiro',
  single_flight_no_result: 'singleFlight não obteve um resultado partilhado',
  atomic_keys_mismatch:
    'O número de chaves declarado pelo script atómico não corresponde ao fornecido, declarado {{expected}}, real {{actual}}',
  atomic_key_not_allowed:
    'O script atómico proíbe o acesso a uma chave não declarada: {{key}}',
  atomic_num_keys_invalid:
    'numKeys do script atómico tem de ser um inteiro não negativo, recebido: {{numKeys}}',
  atomic_result_invalid: 'O script atómico tem de devolver uma cadeia de caracteres',
  atomic_flow_empty_steps: 'steps do fluxo atómico não pode estar vazio',
  atomic_flow_bad_key:
    'O índice KEYS do fluxo atómico é inválido: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'O índice ARGV do fluxo atómico é inválido: {{argv}}',
  atomic_flow_bad_ref: 'O nome ref do fluxo atómico é inválido: {{ref}}',
  atomic_flow_missing_ref: 'O fluxo atómico utilizou um ref sem valor atribuído: {{ref}}',
  atomic_flow_no_return: 'O fluxo atómico não executou return',
  atomic_flow_bad_number:
    'O fluxo atómico encontrou um valor que não pode ser usado como número finito: {{value}}',
  atomic_flow_bad_px:
    'A expiração do fluxo atómico tem de ser um inteiro positivo em milissegundos, recebido: {{px}}',
  atomic_flow_bad_rank:
    'O índice do conjunto ordenado do fluxo atómico tem de ser um inteiro, recebido: {{rank}}',
  atomic_flow_empty_cond: 'A condição and/or do fluxo atómico não pode estar vazia',
  atomic_flow_duplicate_key: 'O nome da chave do fluxo atómico está repetido: {{name}}',
  atomic_flow_unknown_key:
    'O fluxo atómico utilizou um nome de chave não declarado: {{name}}',
  atomic_flow_empty_key_name: 'O nome da chave do fluxo atómico não pode estar vazio',
  atomic_key_missing: 'Falta a chave no fluxo atómico: {{name}}',
  atomic_flow_duplicate_argv:
    'O nome do parâmetro do fluxo atómico está repetido: {{name}}',
  atomic_flow_unknown_argv:
    'O fluxo atómico utilizou um nome de parâmetro não declarado: {{name}}',
  atomic_flow_empty_argv_name:
    'O nome do parâmetro do fluxo atómico não pode estar vazio',
  atomic_argv_missing: 'Falta o parâmetro no fluxo atómico: {{name}}',
});
