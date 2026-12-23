import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ka-GE */
export default I18n.satisfies(zh).define({
  missing_transaction: 'კლიენტს არ აქვს transaction მეთოდი',
  invalid_transaction_client: 'ტრანზაქციის უკუგამოძახებამ მიიღო არასწორი კლიენტი',
  nested_transaction_unsupported:
    'მიმდინარე ტრანზაქციის კლიენტს არ აქვს ჩადგმული ტრანზაქციების მხარდაჭერა',
  root_only_inside_transaction:
    'ტრანზაქციის მიმდინარეობისას {{method}}-ის გამოძახება არ შეიძლება; ეს გამოძახება ტრანზაქციის გარეთ კლიენტზე არ გადავა',
  invalid_transaction_input:
    'უკვე გახსნილ ტრანზაქციაში ტრანზაქციის არგუმენტი უნდა იყოს უკუგამოძახების ფუნქცია',
  missing_member: '{{method}} ვერ მოიძებნა',
  record_already_exists: 'ჩანაწერი უკვე არსებობს',
  invalid_table: 'უნდა გადაეცეს Drizzle-ის ცხრილის ობიექტი',
  invalid_output_entity: 'უნდა გადაეცეს Drizzle-ის ცხრილი ან ხედი',
  invalid_enum: 'უნდა გადაეცეს Drizzle-ის ჩამოთვლა',
  invalid_column_value: 'სვეტის მნიშვნელობა არასწორია',
});
