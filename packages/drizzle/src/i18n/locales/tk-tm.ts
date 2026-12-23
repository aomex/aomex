import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** tk-TM */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Müşteride transaction usuly ýok',
  invalid_transaction_client: 'Tranzaksiýanyň yzyna çagyryşy nädogry müşderi aldy',
  nested_transaction_unsupported:
    'Häzirki tranzaksiýa müşterisi iç-içe tranzaksiýalary goldamaýar',
  root_only_inside_transaction:
    'Tranzaksiýa dowam edýärkä {{method}} çagyryp bolmaýar; bu çagyryş tranzaksiýanyň daşyndaky müşderä geçirilmez',
  invalid_transaction_input:
    'Eýýäm açylan tranzaksiýada tranzaksiýa argumenti yzyna çagyryş funksiýasy bolmaly',
  missing_member: '{{method}} tapylmady',
  record_already_exists: 'Ýazgy eýýäm bar',
  invalid_table: 'Drizzle tablisa obýekti iberilmelidir',
  invalid_output_entity: 'Drizzle tablisasy ýa-da görnüşi iberilmelidir',
  invalid_enum: 'Drizzle sanawy iberilmelidir',
  invalid_column_value: 'Sütün bahasy nädogry',
});
