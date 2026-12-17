import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hy-AM */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Կլիենտը չունի $transaction մեթոդը',
  invalid_transaction_client: 'Գործարքի հետադարձ կանչը ստացել է անվավեր կլիենտ',
  nested_transaction_unsupported:
    'Ընթացիկ գործարքի կլիենտը չի աջակցում ներդրված գործարքներ',
  nested_transaction_array:
    'Արդեն բացված գործարքում հնարավոր չէ օգտագործել զանգվածի ձևը, օգտագործեք հետադարձ կանչ',
  root_only_inside_transaction:
    'Գործարքի ընթացքում հնարավոր չէ կանչել {{method}}, այս կանչը չի փոխանցվի գործարքից դուրս կլիենտին',
  invalid_transaction_input:
    'Արդեն բացված գործարքում գործարքի արգումենտը պետք է լինի հետադարձ կանչի ֆունկցիա',
  invalid_extends_result: '$extends-ը պետք է վերադարձնի կլիենտի օբյեկտ',
  missing_member: '{{method}} չի գտնվել',
  record_already_exists: 'Գրառումն արդեն գոյություն ունի',
});
