import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sl-SI */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} mora biti tipa Decimal128',
      not_in_range: '{{label}} presega dovoljeno območje vrednosti',
    },
    objectId: {
      must_be_objectId: '{{label}} mora biti tipa ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Polje {{field}} ni podprto',
    decimal_not_decimal128: '{{label}} ni mogoče brez izgube pretvoriti v Decimal128',
  },
  invalid_model: 'Posredovati je treba model, ustvarjen z defineMongooseModel',
  plain_object_requires_model: 'Za navaden objekt je treba posredovati model',
  record_already_exists: 'Zapis že obstaja',
  index: {
    help_summary: 'Sinhroniziraj indekse MongoDB',
    load_models: 'Naloži datoteke modelov',
    diff: 'Preveri indekse za sinhronizacijo',
    no_pending: 'Ni indeksov za sinhronizacijo',
    select_message: 'Izberite indekse za sinhronizacijo',
    select_hint:
      '↑↓ premik · Presledek enojni/večkratni izbor · a izberi vse · Enter pošlji',
    confirm: 'Sinhroniziram {{count}} izbranih indeksov? y potrdi, n prekliče',
    cancelled: 'Sinhronizacija preklicana',
    nothing_selected: 'Noben indeks ni izbran',
    add: 'Dodaj',
    drop: 'Izbriši',
    not_connected: 'MongoDB ni povezan; najprej se povežite',
    not_tty: 'Zaženite ta ukaz v interaktivnem terminalu',
    drop_task: 'Izbriši indeks {{name}} modela {{model}}',
    create_task: 'Dodaj indeks {{name}} modela {{model}}',
  },
});
