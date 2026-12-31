import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mk-MK */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} мора да биде од типот Decimal128',
      not_in_range: '{{label}} го надминува дозволениот опсег на вредности',
    },
    objectId: {
      must_be_objectId: '{{label}} мора да биде од типот ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Полето {{field}} не е поддржано',
    decimal_not_decimal128: '{{label}} не може без загуба да се претвори во Decimal128',
  },
  invalid_model: 'Мора да се предаде модел создаден со defineMongooseModel',
  plain_object_requires_model: 'За обичен објект мора да се предаде модел',
  record_already_exists: 'Записот веќе постои',
  index: {
    help_summary: 'Синхронизирај ги индексите на MongoDB',
    load_models: 'Вчитај датотеки со модели',
    diff: 'Провери индекси за синхронизација',
    no_pending: 'Нема индекси за синхронизација',
    select_message: 'Изберете индекси за синхронизација',
    select_hint:
      '↑↓ движење · Space единечен/повеќекратен избор · a избери ги сите · Enter испрати',
    confirm: 'Да се синхронизираат избраните {{count}} индекси? y потврдува, n откажува',
    cancelled: 'Синхронизацијата е откажана',
    nothing_selected: 'Нема избрани индекси',
    add: 'Додај',
    drop: 'Избриши',
    not_connected: 'MongoDB не е поврзан; прво поврзете се',
    not_tty: 'Извршете ја оваа команда во интерактивен терминал',
    drop_task: 'Избриши го индексот {{name}} на {{model}}',
    create_task: 'Додај го индексот {{name}} на {{model}}',
  },
});
