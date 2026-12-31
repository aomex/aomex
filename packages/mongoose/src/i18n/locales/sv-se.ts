import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sv-SE */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} måste vara av typen Decimal128',
      not_in_range: '{{label}} överskrider det tillåtna värdeområdet',
    },
    objectId: {
      must_be_objectId: '{{label}} måste vara av typen ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Fältet {{field}} stöds inte',
    decimal_not_decimal128: '{{label}} kan inte konverteras till Decimal128 utan förlust',
  },
  invalid_model: 'Måste skicka en modell som skapats med defineMongooseModel',
  plain_object_requires_model: 'Vanliga objekt måste skicka med en modell',
  record_already_exists: 'Posten finns redan',
  index: {
    help_summary: 'Synkronisera MongoDB-index',
    load_models: 'Läs in modellfiler',
    diff: 'Kontrollera index som ska synkas',
    no_pending: 'Inga index behöver synkas',
    select_message: 'Välj index att synka',
    select_hint: '↑↓ flytta · Mellanslag enkel/flerval · a markera alla · Enter skicka',
    confirm: 'Synka de {{count}} valda indexen? y bekräftar, n avbryter',
    cancelled: 'Synkroniseringen avbröts',
    nothing_selected: 'Inga index valda',
    add: 'Lägg till',
    drop: 'Ta bort',
    not_connected: 'MongoDB är inte anslutet; anslut först',
    not_tty: 'Kör det här kommandot i en interaktiv terminal',
    drop_task: 'Ta bort index {{name}} för {{model}}',
    create_task: 'Lägg till index {{name}} för {{model}}',
  },
});
