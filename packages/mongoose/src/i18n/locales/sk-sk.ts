import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sk-SK */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} musí byť typu Decimal128',
      not_in_range: '{{label}} prekračuje povolený rozsah hodnôt',
    },
    objectId: {
      must_be_objectId: '{{label}} musí byť typu ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Pole {{field}} nie je podporované',
    decimal_not_decimal128: '{{label}} nemožno bez straty previesť na Decimal128',
  },
  invalid_model: 'Je potrebné odovzdať model vytvorený pomocou defineMongooseModel',
  plain_object_requires_model: 'Pre obyčajný objekt je potrebné odovzdať model',
  record_already_exists: 'Záznam už existuje',
  index: {
    help_summary: 'Synchronizovať indexy MongoDB',
    load_models: 'Načítať súbory modelov',
    diff: 'Skontrolovať indexy na synchronizáciu',
    no_pending: 'Žiadne indexy na synchronizáciu',
    select_message: 'Vyberte indexy na synchronizáciu',
    select_hint:
      '↑↓ pohyb · Medzerník jednoduchý/viacnásobný výber · a vybrať všetko · Enter odoslať',
    confirm: 'Synchronizovať {{count}} vybraných indexov? y potvrdí, n zruší',
    cancelled: 'Synchronizácia zrušená',
    nothing_selected: 'Nie sú vybrané žiadne indexy',
    add: 'Pridať',
    drop: 'Odstrániť',
    not_connected: 'MongoDB nie je pripojené; najprv sa pripojte',
    not_tty: 'Spustite tento príkaz v interaktívnom termináli',
    drop_task: 'Odstrániť index {{name}} modelu {{model}}',
    create_task: 'Pridať index {{name}} modelu {{model}}',
  },
});
