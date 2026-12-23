import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** az-AZ */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klientdə transaction metodu yoxdur',
  invalid_transaction_client: 'Tranzaksiya geri çağırışı etibarsız klient aldı',
  nested_transaction_unsupported:
    'Cari tranzaksiya klienti iç-içə tranzaksiyaları dəstəkləmir',
  root_only_inside_transaction:
    'Tranzaksiya davam edərkən {{method}} çağırıla bilməz, bu çağırış tranzaksiyadan kənar kliente yönəldilməyəcək',
  invalid_transaction_input:
    'Artıq açılmış tranzaksiyada tranzaksiya arqumenti geri çağırış funksiyası olmalıdır',
  missing_member: '{{method}} tapılmadı',
  record_already_exists: 'Qeyd artıq mövcuddur',
  invalid_table: 'Drizzle cədvəl obyekti ötürülməlidir',
  invalid_output_entity: 'Drizzle cədvəli və ya görünüşü ötürülməlidir',
  invalid_enum: 'Drizzle sadalaması ötürülməlidir',
  invalid_column_value: 'Sütun dəyəri etibarsızdır',
});
