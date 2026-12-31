import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pt-PT */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} deve ser do tipo Decimal128',
      not_in_range: '{{label}} excede a faixa de valores permitida',
    },
    objectId: {
      must_be_objectId: '{{label}} deve ser do tipo ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'O campo {{field}} não é suportado',
    decimal_not_decimal128: '{{label}} não pode ser convertido para Decimal128 sem perda',
  },
  invalid_model: 'É necessário passar um modelo criado por defineMongooseModel',
  plain_object_requires_model: 'Objetos simples têm de receber um modelo',
  record_already_exists: 'O registo já existe',
  index: {
    help_summary: 'Sincronizar índices do MongoDB',
    load_models: 'Carregar ficheiros de modelo',
    diff: 'Verificar índices a sincronizar',
    no_pending: 'Não há índices para sincronizar',
    select_message: 'Selecionar índices para sincronizar',
    select_hint:
      '↑↓ mover · Espaço seleção única/múltipla · a selecionar tudo · Enter submeter',
    confirm:
      'Sincronizar os {{count}} índices selecionados? y para confirmar, n para cancelar',
    cancelled: 'Sincronização cancelada',
    nothing_selected: 'Nenhum índice selecionado',
    add: 'Adicionar',
    drop: 'Eliminar',
    not_connected: 'O MongoDB não está ligado; ligue-se primeiro',
    not_tty: 'Execute este comando num terminal interativo',
    drop_task: 'Eliminar o índice {{name}} de {{model}}',
    create_task: 'Adicionar o índice {{name}} de {{model}}',
  },
});
