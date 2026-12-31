import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** es-ES */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} debe ser del tipo Decimal128',
      not_in_range: '{{label}} excede el rango de valores permitido',
    },
    objectId: {
      must_be_objectId: '{{label}} debe ser del tipo ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'El campo {{field}} no es compatible',
    decimal_not_decimal128: '{{label}} no se puede convertir a Decimal128 sin pérdida',
  },
  invalid_model: 'Hay que pasar un modelo creado con defineMongooseModel',
  plain_object_requires_model: 'Los objetos simples deben pasar un modelo',
  record_already_exists: 'El registro ya existe',
  index: {
    help_summary: 'Sincronizar índices de MongoDB',
    load_models: 'Cargar archivos de modelo',
    diff: 'Comprobar índices pendientes de sincronizar',
    no_pending: 'No hay índices que sincronizar',
    select_message: 'Seleccionar índices a sincronizar',
    select_hint:
      '↑↓ mover · Espacio selección simple/múltiple · a seleccionar todo · Intro enviar',
    confirm:
      '¿Sincronizar los {{count}} índices seleccionados? y para confirmar, n para cancelar',
    cancelled: 'Sincronización cancelada',
    nothing_selected: 'No se seleccionó ningún índice',
    add: 'Añadir',
    drop: 'Eliminar',
    not_connected: 'MongoDB no está conectado; conéctese primero',
    not_tty: 'Ejecute este comando en un terminal interactivo',
    drop_task: 'Eliminar el índice {{name}} de {{model}}',
    create_task: 'Añadir el índice {{name}} de {{model}}',
  },
});
