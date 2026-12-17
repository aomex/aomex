import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ka-GE */
export default I18n.satisfies(zh).define({
  missing_transaction: 'კლიენტს არ აქვს $transaction მეთოდი',
  invalid_transaction_client: 'ტრანზაქციის უკუგამოძახებამ მიიღო არასწორი კლიენტი',
  nested_transaction_unsupported:
    'მიმდინარე ტრანზაქციის კლიენტს არ აქვს ჩადგმული ტრანზაქციების მხარდაჭერა',
  nested_transaction_array:
    'უკვე გახსნილ ტრანზაქციაში მასივის ფორმის გამოყენება არ შეიძლება, გამოიყენეთ უკუგამოძახება',
  root_only_inside_transaction:
    'ტრანზაქციის მიმდინარეობისას {{method}}-ის გამოძახება არ შეიძლება; ეს გამოძახება ტრანზაქციის გარეთ კლიენტზე არ გადავა',
  invalid_transaction_input:
    'უკვე გახსნილ ტრანზაქციაში ტრანზაქციის არგუმენტი უნდა იყოს უკუგამოძახების ფუნქცია',
  invalid_extends_result: '$extends-მა უნდა დააბრუნოს კლიენტის ობიექტი',
  missing_member: '{{method}} ვერ მოიძებნა',
  record_already_exists: 'ჩანაწერი უკვე არსებობს',
});
