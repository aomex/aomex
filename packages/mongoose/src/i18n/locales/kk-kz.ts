import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kk-KZ */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} Decimal128 түрі болуы керек',
      not_in_range: '{{label}} рұқсат етілген мән ауқымынан асып түседі',
    },
    objectId: {
      must_be_objectId: '{{label}} ObjectId түрі болуы керек',
    },
  },
  mongoose: {
    unsupported_field: '{{field}} өрісіне қолдау көрсетілмейді',
    decimal_not_decimal128:
      '{{label}} мәнін жоғалтпай Decimal128 түріне түрлендіру мүмкін емес',
  },
  invalid_model: 'defineMongooseModel арқылы жасалған модельді беру керек',
  plain_object_requires_model: 'Қарапайым нысан үшін модельді беру керек',
  record_already_exists: 'Жазба бұрыннан бар',
  index: {
    help_summary: 'MongoDB индекстерін синхрондау',
    load_models: 'Модель файлдарын жүктеу',
    diff: 'Синхрондалатын индекстерді тексеру',
    no_pending: 'Синхрондалатын индекс жоқ',
    select_message: 'Синхрондалатын индекстерді таңдаңыз',
    select_hint:
      '↑↓ жылжыту · Бос орын бір/көп таңдау · a барлығын таңдау · Enter жіберу',
    confirm:
      'Таңдалған {{count}} индексті синхрондау керек пе? y растайды, n болдырмайды',
    cancelled: 'Синхрондаудан бас тартылды',
    nothing_selected: 'Ешқандай индекс таңдалмаған',
    add: 'Қосу',
    drop: 'Жою',
    not_connected: 'MongoDB қосылмаған; алдымен қосылыңыз',
    not_tty: 'Бұл команданы интерактивті терминалда іске қосыңыз',
    drop_task: '{{model}} индексін жою: {{name}}',
    create_task: '{{model}} индексін қосу: {{name}}',
  },
});
