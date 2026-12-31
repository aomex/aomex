import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** it-IT */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} deve essere di tipo Decimal128',
      not_in_range: "{{label}} supera l'intervallo di valori consentito",
    },
    objectId: {
      must_be_objectId: '{{label}} deve essere di tipo ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Il campo {{field}} non è supportato',
    decimal_not_decimal128:
      '{{label}} non può essere convertito in Decimal128 senza perdita',
  },
  invalid_model: 'È necessario passare un modello creato con defineMongooseModel',
  plain_object_requires_model: 'Gli oggetti semplici devono ricevere un modello',
  record_already_exists: 'Il record esiste già',
  index: {
    help_summary: 'Sincronizza gli indici MongoDB',
    load_models: 'Carica i file dei modelli',
    diff: 'Controlla gli indici da sincronizzare',
    no_pending: 'Nessun indice da sincronizzare',
    select_message: 'Seleziona gli indici da sincronizzare',
    select_hint:
      '↑↓ sposta · Spazio selezione singola/multipla · a seleziona tutto · Invio conferma',
    confirm:
      'Sincronizzare i {{count}} indici selezionati? y per confermare, n per annullare',
    cancelled: 'Sincronizzazione annullata',
    nothing_selected: 'Nessun indice selezionato',
    add: 'Aggiungi',
    drop: 'Elimina',
    not_connected: 'MongoDB non è connesso; connettiti prima',
    not_tty: 'Esegui questo comando in un terminale interattivo',
    drop_task: 'Elimina l’indice {{name}} di {{model}}',
    create_task: 'Aggiungi l’indice {{name}} di {{model}}',
  },
});
