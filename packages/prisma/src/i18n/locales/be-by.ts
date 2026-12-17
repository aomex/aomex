import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** be-BY */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Кліент не мае метаду $transaction',
  invalid_transaction_client: 'Зваротны выклік транзакцыі атрымаў несапраўдны кліент',
  nested_transaction_unsupported:
    'Бягучы кліент транзакцыі не падтрымлівае ўкладзеныя транзакцыі',
  nested_transaction_array:
    'Ужо адкрытай транзакцыі нельга перадаваць масіў, выкарыстайце зваротны выклік',
  root_only_inside_transaction:
    'Падчас транзакцыі нельга выклікаць {{method}}, гэты выклік не будзе перанакіраваны на кліент па-за транзакцыяй',
  invalid_transaction_input:
    'Ва ўжо адкрытай транзакцыі аргумент транзакцыі павінен быць функцыяй зваротнага выкліку',
  invalid_extends_result: '$extends павінен вяртаць аб’ект кліента',
  missing_member: 'Не ўдалося знайсці {{method}}',
  record_already_exists: 'Запіс ужо існуе',
});
