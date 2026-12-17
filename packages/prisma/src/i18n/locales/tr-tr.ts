import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** tr-TR */
export default I18n.satisfies(zh).define({
  missing_transaction: 'İstemcide $transaction yöntemi yok',
  invalid_transaction_client: 'İşlem geri çağrısı geçersiz bir istemci aldı',
  nested_transaction_unsupported:
    'Geçerli işlem istemcisi iç içe işlemleri desteklemiyor',
  nested_transaction_array:
    'Zaten açılmış bir işlemde dizi biçimi kullanılamaz, geri çağrı kullanın',
  root_only_inside_transaction:
    'Bir işlem sürerken {{method}} çağrılamaz; bu çağrı işlemin dışındaki istemciye yönlendirilmez',
  invalid_transaction_input:
    'Zaten açılmış bir işlemde işlem bağımsız değişkeni bir geri çağrı işlevi olmalıdır',
  invalid_extends_result: '$extends bir istemci nesnesi döndürmelidir',
  missing_member: '{{method}} bulunamadı',
  record_already_exists: 'Kayıt zaten mevcut',
});
