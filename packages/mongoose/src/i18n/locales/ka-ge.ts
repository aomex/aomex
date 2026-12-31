import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ka-GE */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} უნდა იყოს Decimal128 ტიპის',
      not_in_range: '{{label}} აჭარბებს დაშვებულ მნიშვნელობათა დიაპაზონს',
    },
    objectId: {
      must_be_objectId: '{{label}} უნდა იყოს ObjectId ტიპის',
    },
  },
  mongoose: {
    unsupported_field: 'ველი {{field}} არ არის მხარდაჭერილი',
    decimal_not_decimal128: '{{label}} შეუძლებელია უდანაკარგოდ გადაიყვანოს Decimal128-ში',
  },
  invalid_model: 'უნდა გადმოიცეს defineMongooseModel-ით შექმნილი მოდელი',
  plain_object_requires_model: 'ჩვეულებრივი ობიექტისთვის უნდა გადმოიცეს მოდელი',
  record_already_exists: 'ჩანაწერი უკვე არსებობს',
  index: {
    help_summary: 'MongoDB ინდექსების სინქრონიზაცია',
    load_models: 'მოდელის ფაილების ჩატვირთვა',
    diff: 'სინქრონიზაციის ინდექსების შემოწმება',
    no_pending: 'სინქრონიზაციის ინდექსები არ არის',
    select_message: 'აირჩიეთ სინქრონიზაციის ინდექსები',
    select_hint:
      '↑↓ გადაადგილება · Space ერთი/რამდენიმე არჩევანი · a ყველას არჩევა · Enter გაგზავნა',
    confirm: 'სინქრონიზდეს არჩეული {{count}} ინდექსი? y დასადასტურებლად, n გასაუქმებლად',
    cancelled: 'სინქრონიზაცია გაუქმდა',
    nothing_selected: 'ინდექსი არ არის არჩეული',
    add: 'დამატება',
    drop: 'წაშლა',
    not_connected: 'MongoDB არ არის დაკავშირებული; ჯერ დაუკავშირდით',
    not_tty: 'გაუშვით ეს ბრძანება ინტერაქტიულ ტერმინალში',
    drop_task: '{{model}}-ის ინდექსის {{name}} წაშლა',
    create_task: '{{model}}-ის ინდექსის {{name}} დამატება',
  },
});
