import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hy-AM */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Կլիենտը չունի transaction մեթոդը',
  invalid_transaction_client: 'Գործարքի հետադարձ կանչը ստացել է անվավեր կլիենտ',
  nested_transaction_unsupported:
    'Ընթացիկ գործարքի կլիենտը չի աջակցում ներդրված գործարքներ',
  root_only_inside_transaction:
    'Գործարքի ընթացքում հնարավոր չէ կանչել {{method}}, այս կանչը չի փոխանցվի գործարքից դուրս կլիենտին',
  invalid_transaction_input:
    'Արդեն բացված գործարքում գործարքի արգումենտը պետք է լինի հետադարձ կանչի ֆունկցիա',
  missing_member: '{{method}} չի գտնվել',
  record_already_exists: 'Գրառումն արդեն գոյություն ունի',
  invalid_table: 'Պետք է փոխանցել Drizzle աղյուսակի օբյեկտ',
  invalid_output_entity: 'Պետք է փոխանցել Drizzle աղյուսակ կամ տեսք',
  invalid_enum: 'Պետք է փոխանցել Drizzle թվարկում',
  invalid_column_value: 'Սյան արժեքն անվավեր է',
});
