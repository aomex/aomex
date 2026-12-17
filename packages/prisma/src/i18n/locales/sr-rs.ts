import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sr-RS */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Клијенту недостаје метод $transaction',
  invalid_transaction_client: 'Повратни позив трансакције је примио неважећи клијент',
  nested_transaction_unsupported:
    'Тренутни клијент трансакције не подржава угњеждене трансакције',
  nested_transaction_array:
    'У већ отвореној трансакцији не може се користити облик низа, користите повратни позив',
  root_only_inside_transaction:
    'Током трансакције није могуће позвати {{method}}; овај позив неће бити преусмерен на клијента изван трансакције',
  invalid_transaction_input:
    'У већ отвореној трансакцији аргумент трансакције мора бити функција повратног позива',
  invalid_extends_result: '$extends мора да врати објекат клијента',
  missing_member: '{{method}} није пронађен',
  record_already_exists: 'Запис већ постоји',
});
