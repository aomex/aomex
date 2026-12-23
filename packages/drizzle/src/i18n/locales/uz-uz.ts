import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uz-UZ */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Mijozda transaction metodi yo‘q',
  invalid_transaction_client: 'Tranzaksiya qayta chaqiruvi yaroqsiz mijoz oldi',
  nested_transaction_unsupported:
    'Joriy tranzaksiya mijoz ichma-ich tranzaksiyalarni qo‘llamaydi',
  root_only_inside_transaction:
    'Tranzaksiya davom etayotganda {{method}} ni chaqirib bo‘lmaydi; bu chaqiruv tranzaksiyadan tashqaridagi mijozga yo‘naltirilmaydi',
  invalid_transaction_input:
    'Allaqachon ochilgan tranzaksiyada tranzaksiya argumenti qayta chaqiruv funksiyasi bo‘lishi kerak',
  missing_member: '{{method}} topilmadi',
  record_already_exists: 'Yozuv allaqachon mavjud',
  invalid_table: 'Drizzle jadval obyektini yuborish kerak',
  invalid_output_entity: 'Drizzle jadvali yoki ko‘rinishini yuborish kerak',
  invalid_enum: 'Drizzle sanog‘ini yuborish kerak',
  invalid_column_value: 'Ustun qiymati yaroqsiz',
});
