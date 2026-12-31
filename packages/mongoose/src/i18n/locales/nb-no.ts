import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** nb-NO */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} må være av typen Desimal128',
      not_in_range: '{{label}} overskrider det tillatte verdiområdet',
    },
    objectId: {
      must_be_objectId: '{{label}} må være av typen ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Feltet {{field}} støttes ikke',
    decimal_not_decimal128: '{{label}} kan ikke konverteres til Decimal128 uten tap',
  },
  invalid_model: 'Må sende inn en modell opprettet med defineMongooseModel',
  plain_object_requires_model: 'Vanlige objekter må sende inn en modell',
  record_already_exists: 'Posten finnes allerede',
  index: {
    help_summary: 'Synkroniser MongoDB-indekser',
    load_models: 'Last inn modellfiler',
    diff: 'Sjekk indekser som må synkroniseres',
    no_pending: 'Ingen indekser å synkronisere',
    select_message: 'Velg indekser som skal synkroniseres',
    select_hint: '↑↓ flytt · Mellomrom enkelt/flervalg · a velg alle · Enter send',
    confirm: 'Synkronisere de {{count}} valgte indeksene? y bekrefter, n avbryter',
    cancelled: 'Synkronisering avbrutt',
    nothing_selected: 'Ingen indekser valgt',
    add: 'Legg til',
    drop: 'Slett',
    not_connected: 'MongoDB er ikke tilkoblet; koble til først',
    not_tty: 'Kjør denne kommandoen i en interaktiv terminal',
    drop_task: 'Slett indeksen {{name}} for {{model}}',
    create_task: 'Legg til indeksen {{name}} for {{model}}',
  },
});
