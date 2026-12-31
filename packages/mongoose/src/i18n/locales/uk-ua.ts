import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uk-UA */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} має бути типу Decimal128',
      not_in_range: '{{label}} перевищує допустимий діапазон значень',
    },
    objectId: {
      must_be_objectId: '{{label}} має бути типу ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Поле {{field}} не підтримується',
    decimal_not_decimal128: '{{label}} неможливо без втрат перетворити на Decimal128',
  },
  invalid_model: 'Потрібно передати модель, створену через defineMongooseModel',
  plain_object_requires_model: 'Для звичайного об’єкта потрібно передати модель',
  record_already_exists: 'Запис уже існує',
  index: {
    help_summary: 'Синхронізувати індекси MongoDB',
    load_models: 'Завантажити файли моделей',
    diff: 'Перевірити індекси для синхронізації',
    no_pending: 'Немає індексів для синхронізації',
    select_message: 'Виберіть індекси для синхронізації',
    select_hint:
      '↑↓ рух · Пробіл одиночний/множинний вибір · a вибрати все · Enter підтвердити',
    confirm: 'Синхронізувати вибрані індекси ({{count}})? y — підтвердити, n — скасувати',
    cancelled: 'Синхронізацію скасовано',
    nothing_selected: 'Індекси не вибрано',
    add: 'Додати',
    drop: 'Видалити',
    not_connected: 'MongoDB не підключено; спочатку підключіться',
    not_tty: 'Запустіть цю команду в інтерактивному терміналі',
    drop_task: 'Видалити індекс {{name}} моделі {{model}}',
    create_task: 'Додати індекс {{name}} моделі {{model}}',
  },
});
