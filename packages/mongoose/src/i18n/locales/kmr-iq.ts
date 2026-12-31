import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kmr-IQ */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} divê ji tîpa Dehanî128 be',
      not_in_range: '{{label}} ji rêza nirxa destûr derbas dibe',
    },
    objectId: {
      must_be_objectId: '{{label}} divê ji cureyê ObjectId be',
    },
  },
  mongoose: {
    unsupported_field: 'Qada {{field}} nayê piştgirîkirin',
    decimal_not_decimal128: '{{label}} bê windakirin nayê veguherandin bo Decimal128',
  },
  invalid_model: 'Divê modelek were şandin ku bi defineMongooseModel hatiye çêkirin',
  plain_object_requires_model: 'Ji bo objeya asayî divê model were şandin',
  record_already_exists: 'Tomar jixwe heye',
  index: {
    help_summary: 'Endeksên MongoDB hevdeng bike',
    load_models: 'Pelên modelê bar bike',
    diff: 'Endeksên ku divê hevdeng bibin kontrol bike',
    no_pending: 'Endeksên ku divê hevdeng bibin tune ne',
    select_message: 'Endeksên ku dê hevdeng bibin hilbijêre',
    select_hint:
      '↑↓ biçe · Space yek/pir hilbijartin · a hemûyan hilbijêre · Enter bişîne',
    confirm:
      '{{count}} endeksên hilbijartî hevdeng bibin? Ji bo piştrastkirinê y, ji bo betalkirinê n',
    cancelled: 'Hevdengkirin hate betalkirin',
    nothing_selected: 'Tu endeks nehat hilbijartin',
    add: 'Lê zêde bike',
    drop: 'Jê bibe',
    not_connected: 'MongoDB ne girêdayî ye; pêşî girêbide',
    not_tty: 'Vê fermanê di termînaleke înteraktîf de bixebitîne',
    drop_task: 'Endeksa {{name}} ya {{model}} jê bibe',
    create_task: 'Endeksa {{name}} ya {{model}} lê zêde bike',
  },
});
