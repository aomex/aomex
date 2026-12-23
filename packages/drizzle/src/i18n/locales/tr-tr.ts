import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** tr-TR */
export default I18n.satisfies(zh).define({
  missing_transaction: 'İstemcide transaction yöntemi yok',
  invalid_transaction_client: 'İşlem geri çağrısı geçersiz bir istemci aldı',
  nested_transaction_unsupported:
    'Geçerli işlem istemcisi iç içe işlemleri desteklemiyor',
  root_only_inside_transaction:
    'İşlem sürerken {{method}} çağrılamaz; bu çağrı işlem dışındaki istemciye yönlendirilmez',
  invalid_transaction_input:
    'Açık bir işlem içinde argüman bir geri çağrı işlevi olmalıdır',
  missing_member: '{{method}} bulunamadı',
  record_already_exists: 'Kayıt zaten var',
  invalid_table: 'Bir Drizzle tablo nesnesi verilmelidir',
  invalid_output_entity: 'Bir Drizzle tablosu veya görünümü verilmelidir',
  invalid_enum: 'Bir Drizzle enum verilmelidir',
  invalid_column_value: 'Sütun değeri geçersiz',
});
