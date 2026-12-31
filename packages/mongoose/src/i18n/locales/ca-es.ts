import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ca-ES */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} ha de ser del tipus Decimal128',
      not_in_range: "{{label}} supera l'interval de valors permès",
    },
    objectId: {
      must_be_objectId: '{{label}} ha de ser del tipus ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'El camp {{field}} no és compatible',
    decimal_not_decimal128: '{{label}} no es pot convertir a Decimal128 sense pèrdua',
  },
  invalid_model: 'Cal passar un model creat amb defineMongooseModel',
  plain_object_requires_model: 'Els objectes simples han de passar un model',
  record_already_exists: 'El registre ja existeix',
  index: {
    help_summary: 'Sincronitza els índexs de MongoDB',
    load_models: 'Carrega els fitxers de model',
    diff: 'Comprova els índexs per sincronitzar',
    no_pending: 'No hi ha índexs per sincronitzar',
    select_message: 'Selecciona els índexs per sincronitzar',
    select_hint:
      '↑↓ mou · Espai selecció simple/múltiple · a selecciona-ho tot · Retorn envia',
    confirm:
      'Vols sincronitzar els {{count}} índexs seleccionats? y per confirmar, n per cancel·lar',
    cancelled: 'Sincronització cancel·lada',
    nothing_selected: 'No s’ha seleccionat cap índex',
    add: 'Afegeix',
    drop: 'Suprimeix',
    not_connected: 'MongoDB no està connectat; connecta’t primer',
    not_tty: 'Executa aquesta ordre en un terminal interactiu',
    drop_task: 'Suprimeix l’índex {{name}} de {{model}}',
    create_task: 'Afegeix l’índex {{name}} de {{model}}',
  },
});
