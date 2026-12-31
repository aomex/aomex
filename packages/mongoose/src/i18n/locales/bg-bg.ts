import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** bg-BG */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} трябва да е от тип Decimal128',
      not_in_range: '{{label}} надвишава допустимия диапазон на стойност',
    },
    objectId: {
      must_be_objectId: '{{label}} трябва да е от тип ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Полето {{field}} не се поддържа',
    decimal_not_decimal128: '{{label}} не може да се преобразува в Decimal128 без загуба',
  },
  invalid_model: 'Трябва да се подаде модел, създаден чрез defineMongooseModel',
  plain_object_requires_model: 'За обикновен обект трябва да се подаде модел',
  record_already_exists: 'Записът вече съществува',
  index: {
    help_summary: 'Синхронизиране на индекси в MongoDB',
    load_models: 'Зареждане на файлове с модели',
    diff: 'Проверка на индекси за синхронизиране',
    no_pending: 'Няма индекси за синхронизиране',
    select_message: 'Изберете индекси за синхронизиране',
    select_hint:
      '↑↓ движение · Интервал единичен/множествен избор · a избор на всички · Enter изпращане',
    confirm:
      'Да се синхронизират ли избраните {{count}} индекса? y потвърждава, n отказва',
    cancelled: 'Синхронизирането е отказано',
    nothing_selected: 'Няма избрани индекси',
    add: 'Добавяне',
    drop: 'Изтриване',
    not_connected: 'MongoDB не е свързана; първо се свържете',
    not_tty: 'Изпълнете тази команда в интерактивен терминал',
    drop_task: 'Изтриване на индекс {{name}} на {{model}}',
    create_task: 'Добавяне на индекс {{name}} на {{model}}',
  },
});
