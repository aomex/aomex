import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mn-MN */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} Decimal128 төрлийн байх ёстой',
      not_in_range: '{{label}} зөвшөөрөгдсөн утгын хязгаараас хэтэрсэн байна',
    },
    objectId: {
      must_be_objectId: '{{label}} нь ObjectId төрлийн байх ёстой',
    },
  },
  mongoose: {
    unsupported_field: '{{field}} талбарыг дэмжихгүй',
    decimal_not_decimal128:
      '{{label}}-г алдагдалгүйгээр Decimal128 болгон хөрвүүлэх боломжгүй',
  },
  invalid_model: 'defineMongooseModel-ээр үүсгэсэн моделийг дамжуулах ёстой',
  plain_object_requires_model: 'Энгийн объектод моделийг дамжуулах ёстой',
  record_already_exists: 'Бичлэг аль хэдийн байна',
  index: {
    help_summary: 'MongoDB индексүүдийг синк хийх',
    load_models: 'Модел файлуудыг ачаалах',
    diff: 'Синк хийх индексүүдийг шалгах',
    no_pending: 'Синк хийх индекс алга',
    select_message: 'Синк хийх индексээ сонгоно уу',
    select_hint: '↑↓ шилжих · Space нэг/олон сонголт · a бүгдийг сонгох · Enter илгээх',
    confirm: 'Сонгосон {{count}} индексийг синк хийх үү? y баталгаажуулна, n цуцална',
    cancelled: 'Синк хийхийг цуцаллаа',
    nothing_selected: 'Индекс сонгоогүй',
    add: 'Нэмэх',
    drop: 'Устгах',
    not_connected: 'MongoDB холбогдоогүй; эхлээд холбогдоно уу',
    not_tty: 'Энэ командыг интерактив терминалд ажиллуулна уу',
    drop_task: '{{model}}-ийн {{name}} индексийг устгах',
    create_task: '{{model}}-ийн {{name}} индексийг нэмэх',
  },
});
