import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** et-EE */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} peab olema tüüp Decimal128',
      not_in_range: '{{label}} ületab lubatud väärtusvahemikku',
    },
    objectId: {
      must_be_objectId: '{{label}} peab olema tüübiga ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Välja {{field}} ei toetata',
    decimal_not_decimal128: '{{label}} ei saa kadudeta teisendada Decimal128-ks',
  },
  invalid_model: 'Tuleb anda defineMongooseModel abil loodud mudel',
  plain_object_requires_model: 'Tavalise objekti jaoks tuleb anda mudel',
  record_already_exists: 'Kirje on juba olemas',
  index: {
    help_summary: 'Sünkrooni MongoDB indeksid',
    load_models: 'Laadi mudelifailid',
    diff: 'Kontrolli sünkroonitavaid indekseid',
    no_pending: 'Sünkroonitavaid indekseid pole',
    select_message: 'Vali sünkroonitavad indeksid',
    select_hint: '↑↓ liigu · Tühik üksik/mitmikvalik · a vali kõik · Enter saada',
    confirm: 'Kas sünkroonida {{count}} valitud indeksit? y kinnitab, n tühistab',
    cancelled: 'Sünkroonimine tühistati',
    nothing_selected: 'Ühtegi indeksit pole valitud',
    add: 'Lisa',
    drop: 'Kustuta',
    not_connected: 'MongoDB pole ühendatud; ühendu esmalt',
    not_tty: 'Käivita see käsk interaktiivses terminalis',
    drop_task: 'Kustuta mudeli {{model}} indeks {{name}}',
    create_task: 'Lisa mudeli {{model}} indeks {{name}}',
  },
});
