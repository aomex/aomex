import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** da-DK */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} skal være af typen Decimal128',
      not_in_range: '{{label}} overskrider det tilladte værdiområde',
    },
    objectId: {
      must_be_objectId: '{{label}} skal være af typen ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Feltet {{field}} understøttes ikke',
    decimal_not_decimal128: '{{label}} kan ikke konverteres til Decimal128 uden tab',
  },
  invalid_model: 'Der skal sendes en model oprettet med defineMongooseModel',
  plain_object_requires_model: 'Almindelige objekter skal have en model',
  record_already_exists: 'Posten findes allerede',
  index: {
    help_summary: 'Synkroniser MongoDB-indekser',
    load_models: 'Indlæs model-filer',
    diff: 'Tjek indekser der skal synkroniseres',
    no_pending: 'Ingen indekser skal synkroniseres',
    select_message: 'Vælg indekser der skal synkroniseres',
    select_hint: '↑↓ flyt · Mellemrum enkelt/flervalg · a vælg alle · Enter send',
    confirm: 'Synkroniser de {{count}} valgte indekser? y bekræfter, n annullerer',
    cancelled: 'Synkronisering annulleret',
    nothing_selected: 'Ingen indekser valgt',
    add: 'Tilføj',
    drop: 'Slet',
    not_connected: 'MongoDB er ikke forbundet; forbind først',
    not_tty: 'Kør denne kommando i en interaktiv terminal',
    drop_task: 'Slet indekset {{name}} for {{model}}',
    create_task: 'Tilføj indekset {{name}} for {{model}}',
  },
});
