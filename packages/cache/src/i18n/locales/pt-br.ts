import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pt-BR */
export default I18n.satisfies(zh).define({
  wrong_type: 'O valor é do tipo incorreto',
  not_integer: 'o valor não é um número inteiro',
  single_flight_no_result: 'singleFlight não obteve um resultado compartilhado',
  atomic_keys_mismatch:
    'A quantidade de chaves declarada pelo script atômico não confere com a informada, declarado {{expected}}, real {{actual}}',
  atomic_key_not_allowed:
    'O script atômico proíbe o acesso a uma chave não declarada: {{key}}',
  atomic_num_keys_invalid:
    'numKeys do script atômico deve ser um inteiro não negativo, recebido: {{numKeys}}',
  atomic_result_invalid: 'O script atômico deve retornar uma cadeia de caracteres',
  atomic_flow_empty_steps: 'steps do fluxo atômico não pode estar vazio',
  atomic_flow_bad_key:
    'O índice KEYS do fluxo atômico é inválido: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'O índice ARGV do fluxo atômico é inválido: {{argv}}',
  atomic_flow_bad_ref: 'O nome ref do fluxo atômico é inválido: {{ref}}',
  atomic_flow_missing_ref: 'O fluxo atômico usou um ref sem valor atribuído: {{ref}}',
  atomic_flow_no_return: 'O fluxo atômico não executou return',
  atomic_flow_bad_number:
    'O fluxo atômico encontrou um valor que não pode ser usado como número finito: {{value}}',
  atomic_flow_bad_px:
    'A expiração do fluxo atômico deve ser um inteiro positivo em milissegundos, recebido: {{px}}',
  atomic_flow_bad_rank:
    'O índice do conjunto ordenado do fluxo atômico deve ser um inteiro, recebido: {{rank}}',
  atomic_flow_empty_cond: 'A condição and/or do fluxo atômico não pode estar vazia',
  atomic_flow_duplicate_key: 'O nome da chave do fluxo atômico está repetido: {{name}}',
  atomic_flow_unknown_key:
    'O fluxo atômico usou um nome de chave não declarado: {{name}}',
  atomic_flow_empty_key_name: 'O nome da chave do fluxo atômico não pode estar vazio',
  atomic_key_missing: 'Falta a chave no fluxo atômico: {{name}}',
  atomic_flow_duplicate_argv:
    'O nome do parâmetro do fluxo atômico está repetido: {{name}}',
  atomic_flow_unknown_argv:
    'O fluxo atômico usou um nome de parâmetro não declarado: {{name}}',
  atomic_flow_empty_argv_name:
    'O nome do parâmetro do fluxo atômico não pode estar vazio',
  atomic_argv_missing: 'Falta o parâmetro no fluxo atômico: {{name}}',
});
