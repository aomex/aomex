import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hr-HR */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} mora biti tipa Decimal128',
      not_in_range: '{{label}} prelazi dopušteni raspon vrijednosti',
    },
    objectId: {
      must_be_objectId: '{{label}} mora biti tipa ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Polje {{field}} nije podržano',
    decimal_not_decimal128: '{{label}} se ne može bez gubitka pretvoriti u Decimal128',
  },
  invalid_model: 'Potrebno je proslijediti model stvoren pomoću defineMongooseModel',
  plain_object_requires_model: 'Za običan objekt potrebno je proslijediti model',
  record_already_exists: 'Zapis već postoji',
  index: {
    help_summary: 'Sinkroniziraj MongoDB indekse',
    load_models: 'Učitaj datoteke modela',
    diff: 'Provjeri indekse za sinkronizaciju',
    no_pending: 'Nema indeksa za sinkronizaciju',
    select_message: 'Odaberite indekse za sinkronizaciju',
    select_hint:
      '↑↓ pomak · Razmak jednostruki/višestruki odabir · a odaberi sve · Enter pošalji',
    confirm: 'Sinkronizirati {{count}} odabranih indeksa? y potvrđuje, n odustaje',
    cancelled: 'Sinkronizacija otkazana',
    nothing_selected: 'Nije odabran nijedan indeks',
    add: 'Dodaj',
    drop: 'Izbriši',
    not_connected: 'MongoDB nije povezan; prvo se povežite',
    not_tty: 'Pokrenite ovu naredbu u interaktivnom terminalu',
    drop_task: 'Izbriši indeks {{name}} modela {{model}}',
    create_task: 'Dodaj indeks {{name}} modela {{model}}',
  },
});
