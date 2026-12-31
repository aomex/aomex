import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sr-RS */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} мора бити типа Decimal128',
      not_in_range: '{{label}} прелази дозвољени опсег вредности',
    },
    objectId: {
      must_be_objectId: '{{label}} мора бити типа ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Поље {{field}} није подржано',
    decimal_not_decimal128: '{{label}} не може без губитка да се претвори у Decimal128',
  },
  invalid_model: 'Мора се проследити модел креиран помоћу defineMongooseModel',
  plain_object_requires_model: 'За обичан објекат мора се проследити модел',
  record_already_exists: 'Запис већ постоји',
  index: {
    help_summary: 'Sinhronizuj MongoDB indekse',
    load_models: 'Učitaj datoteke modela',
    diff: 'Proveri indekse za sinhronizaciju',
    no_pending: 'Nema indeksa za sinhronizaciju',
    select_message: 'Izaberite indekse za sinhronizaciju',
    select_hint:
      '↑↓ pomeraj · Razmak jednostruki/višestruki izbor · a izaberi sve · Enter pošalji',
    confirm: 'Sinhronizovati {{count}} izabranih indeksa? y potvrđuje, n otkazuje',
    cancelled: 'Sinhronizacija otkazana',
    nothing_selected: 'Nije izabran nijedan indeks',
    add: 'Dodaj',
    drop: 'Obriši',
    not_connected: 'MongoDB nije povezan; prvo se povežite',
    not_tty: 'Pokrenite ovu komandu u interaktivnom terminalu',
    drop_task: 'Obriši indeks {{name}} modela {{model}}',
    create_task: 'Dodaj indeks {{name}} modela {{model}}',
  },
});
