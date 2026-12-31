import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lv-LV */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} ir jābūt veidam Decimal128',
      not_in_range: '{{label}} pārsniedz atļauto vērtību diapazonu',
    },
    objectId: {
      must_be_objectId: '{{label}} tipam ir jābūt ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Lauks {{field}} netiek atbalstīts',
    decimal_not_decimal128: '{{label}} nevar bez zudumiem pārveidot par Decimal128',
  },
  invalid_model: 'Jānodod modelis, kas izveidots ar defineMongooseModel',
  plain_object_requires_model: 'Parastam objektam jānodod modelis',
  record_already_exists: 'Ieraksts jau pastāv',
  index: {
    help_summary: 'Sinhronizēt MongoDB indeksus',
    load_models: 'Ielādēt modeļu failus',
    diff: 'Pārbaudīt sinhronizējamos indeksus',
    no_pending: 'Nav sinhronizējamu indeksu',
    select_message: 'Atlasiet sinhronizējamos indeksus',
    select_hint:
      '↑↓ pārvietot · Atstarpe viena/vairāku atlase · a atlasīt visu · Enter iesniegt',
    confirm: 'Sinhronizēt {{count}} atlasītos indeksus? y apstiprina, n atceļ',
    cancelled: 'Sinhronizācija atcelta',
    nothing_selected: 'Nav atlasīts neviens indekss',
    add: 'Pievienot',
    drop: 'Dzēst',
    not_connected: 'MongoDB nav savienots; vispirms izveidojiet savienojumu',
    not_tty: 'Palaidiet šo komandu interaktīvā terminālī',
    drop_task: 'Dzēst {{model}} indeksu {{name}}',
    create_task: 'Pievienot {{model}} indeksu {{name}}',
  },
});
