import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kmr-IQ */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Xerîdar rêbaza $transaction tune ye',
  invalid_transaction_client: 'Vegera danûstendinê xerîdarek nederbasdar stand',
  nested_transaction_unsupported:
    'Xerîdarê danûstendina niha piştgirîya danûstendinên navhevok nake',
  nested_transaction_array:
    'Di danûstendineke jixwe vekirî de şêweya rêzê nayê bikaranîn, vegerê bi kar bîne',
  root_only_inside_transaction:
    'Dema danûstendin didome {{method}} nayê gazîkirin; ev gazî naçe ser xerîdarê derveyî danûstendinê',
  invalid_transaction_input:
    'Di danûstendineke jixwe vekirî de divê argumana danûstendinê fonksiyoneke vegerê be',
  invalid_extends_result: '$extends divê tiştekî xerîdar vegerîne',
  missing_member: '{{method}} nehat dîtin',
  record_already_exists: 'Tomar jixwe heye',
});
