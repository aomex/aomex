import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uz-UZ */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Mijozda $transaction metodi yo‘q',
  invalid_transaction_client: 'Tranzaksiya qayta chaqiruvi yaroqsiz mijoz oldi',
  nested_transaction_unsupported:
    'Joriy tranzaksiya mijoz ichma-ich tranzaksiyalarni qo‘llamaydi',
  nested_transaction_array:
    'Allaqachon ochilgan tranzaksiyada massiv shaklidan foydalanib bo‘lmaydi, qayta chaqiruvdan foydalaning',
  root_only_inside_transaction:
    'Tranzaksiya davom etayotganda {{method}} ni chaqirib bo‘lmaydi; bu chaqiruv tranzaksiyadan tashqaridagi mijozga yo‘naltirilmaydi',
  invalid_transaction_input:
    'Allaqachon ochilgan tranzaksiyada tranzaksiya argumenti qayta chaqiruv funksiyasi bo‘lishi kerak',
  invalid_extends_result: '$extends mijoz obyektini qaytarishi kerak',
  missing_member: '{{method}} topilmadi',
  record_already_exists: 'Yozuv allaqachon mavjud',
});
