import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** gl-ES */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} debe ser do tipo Decimal128',
      not_in_range: '{{label}} supera o intervalo de valores permitido',
    },
    objectId: {
      must_be_objectId: '{{label}} debe ser do tipo ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'O campo {{field}} non é compatible',
    decimal_not_decimal128: '{{label}} non se pode converter a Decimal128 sen perda',
  },
  invalid_model: 'Hai que pasar un modelo creado con defineMongooseModel',
  plain_object_requires_model: 'Os obxectos simples deben pasar un modelo',
  record_already_exists: 'O rexistro xa existe',
  index: {
    help_summary: 'Sincronizar os índices de MongoDB',
    load_models: 'Cargar os ficheiros de modelo',
    diff: 'Comprobar os índices pendentes de sincronizar',
    no_pending: 'Non hai índices que sincronizar',
    select_message: 'Seleccionar os índices a sincronizar',
    select_hint:
      '↑↓ mover · Espazo selección simple/múltiple · a seleccionar todo · Intro enviar',
    confirm:
      'Sincronizar os {{count}} índices seleccionados? y para confirmar, n para cancelar',
    cancelled: 'Sincronización cancelada',
    nothing_selected: 'Non se seleccionou ningún índice',
    add: 'Engadir',
    drop: 'Eliminar',
    not_connected: 'MongoDB non está conectado; conecte primeiro',
    not_tty: 'Execute este comando nun terminal interactivo',
    drop_task: 'Eliminar o índice {{name}} de {{model}}',
    create_task: 'Engadir o índice {{name}} de {{model}}',
  },
});
