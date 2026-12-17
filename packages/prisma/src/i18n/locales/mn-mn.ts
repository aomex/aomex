import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mn-MN */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Клиентэд $transaction арга байхгүй',
  invalid_transaction_client: 'Гүйлгээний буцаалт дуудлага хүчингүй клиент хүлээн авлаа',
  nested_transaction_unsupported:
    'Одоогийн гүйлгээний клиент үүрлэсэн гүйлгээг дэмждэггүй',
  nested_transaction_array:
    'Аль хэдийн нээгдсэн гүйлгээнд массив хэлбэрийг ашиглах боломжгүй, буцаалт дуудлага ашиглана уу',
  root_only_inside_transaction:
    'Гүйлгээ явагдаж байхад {{method}}-г дуудах боломжгүй; энэ дуудлага гүйлгээний гаднах клиент рүү шилжихгүй',
  invalid_transaction_input:
    'Аль хэдийн нээгдсэн гүйлгээнд гүйлгээний аргумент буцаалт дуудлагын функц байх ёстой',
  invalid_extends_result: '$extends клиент объект буцаах ёстой',
  missing_member: '{{method}} олдсонгүй',
  record_already_exists: 'Бичлэг аль хэдийн байна',
});
