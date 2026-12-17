import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mk-MK */
export default I18n.satisfies(zh).define({
  missing_transaction: 'На клиентот му недостасува методот $transaction',
  invalid_transaction_client: 'Повратниот повик на трансакцијата доби неважечки клиент',
  nested_transaction_unsupported:
    'Тековниот клиент на трансакцијата не поддржува вгнездени трансакции',
  nested_transaction_array:
    'Во веќе отворена трансакција не може да се користи форма на низа, користете повратен повик',
  root_only_inside_transaction:
    'За време на трансакција не може да се повика {{method}}; повикот нема да се пренасочи кон клиентот надвор од трансакцијата',
  invalid_transaction_input:
    'Во веќе отворена трансакција аргументот на трансакцијата мора да биде функција за повратен повик',
  invalid_extends_result: '$extends мора да врати објект клиент',
  missing_member: 'Не е пронајден {{method}}',
  record_already_exists: 'Записот веќе постои',
});
