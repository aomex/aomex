import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kmr-IQ */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Xerîdar rêbaza transaction tune ye',
  invalid_transaction_client: 'Vegera danûstendinê xerîdarek nederbasdar stand',
  nested_transaction_unsupported:
    'Xerîdarê danûstendina niha piştgirîya danûstendinên navhevok nake',
  root_only_inside_transaction:
    'Dema danûstendin didome {{method}} nayê gazîkirin; ev gazî naçe ser xerîdarê derveyî danûstendinê',
  invalid_transaction_input:
    'Di danûstendineke jixwe vekirî de divê argumana danûstendinê fonksiyoneke vegerê be',
  missing_member: '{{method}} nehat dîtin',
  record_already_exists: 'Tomar jixwe heye',
  invalid_table: 'Divê tiştekî tabloya Drizzle were şandin',
  invalid_output_entity: 'Divê tablo an dîtina Drizzle were şandin',
  invalid_enum: 'Divê jimartina Drizzle were şandin',
  invalid_column_value: 'Nirxa stûnê nederbasdar e',
});
