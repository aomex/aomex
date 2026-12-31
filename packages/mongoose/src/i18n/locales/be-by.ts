import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** be-BY */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} павінен быць тыпу Decimal128',
      not_in_range: '{{label}} перавышае дазволены дыяпазон значэнняў',
    },
    objectId: {
      must_be_objectId: '{{label}} павінен быць тыпу ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Поле {{field}} не падтрымліваецца',
    decimal_not_decimal128: '{{label}} нельга без страт пераўтварыць у Decimal128',
  },
  invalid_model: 'Трэба перадаць мадэль, створаную праз defineMongooseModel',
  plain_object_requires_model: 'Для звычайнага аб’екта трэба перадаць мадэль',
  record_already_exists: 'Запіс ужо існуе',
  index: {
    help_summary: 'Сінхранізаваць індэксы MongoDB',
    load_models: 'Загрузіць файлы мадэляў',
    diff: 'Праверыць індэксы для сінхранізацыі',
    no_pending: 'Няма індэксаў для сінхранізацыі',
    select_message: 'Выберыце індэксы для сінхранізацыі',
    select_hint:
      '↑↓ рух · Прабел адзінкавы/множны выбар · a выбраць усе · Enter пацвердзіць',
    confirm:
      'Сінхранізаваць выбраныя індэксы ({{count}})? y — пацвердзіць, n — скасаваць',
    cancelled: 'Сінхранізацыю скасавана',
    nothing_selected: 'Індэксы не выбраны',
    add: 'Дадаць',
    drop: 'Выдаліць',
    not_connected: 'MongoDB не падключана; спачатку падключыцеся',
    not_tty: 'Запусціце гэту каманду ў інтэрактыўным тэрмінале',
    drop_task: 'Выдаліць індэкс {{name}} мадэлі {{model}}',
    create_task: 'Дадаць індэкс {{name}} мадэлі {{model}}',
  },
});
