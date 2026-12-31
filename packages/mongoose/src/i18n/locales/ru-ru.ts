import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ru-RU */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} должен иметь тип Decimal128.',
      not_in_range: '{{label}} выходит за допустимый диапазон значений',
    },
    objectId: {
      must_be_objectId: '{{label}} должен иметь тип ObjectId.',
    },
  },
  mongoose: {
    unsupported_field: 'Поле {{field}} не поддерживается',
    decimal_not_decimal128: '{{label}} нельзя без потерь преобразовать в Decimal128',
  },
  invalid_model: 'Нужно передать модель, созданную через defineMongooseModel',
  plain_object_requires_model: 'Для обычного объекта нужно передать модель',
  record_already_exists: 'Запись уже существует',
  index: {
    help_summary: 'Синхронизировать индексы MongoDB',
    load_models: 'Загрузить файлы моделей',
    diff: 'Проверить индексы для синхронизации',
    no_pending: 'Нет индексов для синхронизации',
    select_message: 'Выберите индексы для синхронизации',
    select_hint:
      '↑↓ перемещение · Пробел одиночный/множественный выбор · a выбрать все · Enter подтвердить',
    confirm:
      'Синхронизировать выбранные индексы ({{count}})? y — подтвердить, n — отменить',
    cancelled: 'Синхронизация отменена',
    nothing_selected: 'Индексы не выбраны',
    add: 'Добавить',
    drop: 'Удалить',
    not_connected: 'MongoDB не подключена; сначала подключитесь',
    not_tty: 'Запустите эту команду в интерактивном терминале',
    drop_task: 'Удалить индекс {{name}} модели {{model}}',
    create_task: 'Добавить индекс {{name}} модели {{model}}',
  },
});
