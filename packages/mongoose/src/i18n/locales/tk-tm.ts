import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** tk-TM */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} “Decimal128” görnüşli bolmaly',
      not_in_range: '{{label}} rugsat edilen bahadan ýokary',
    },
    objectId: {
      must_be_objectId: '{{label}} ObjectId görnüşli bolmaly',
    },
  },
  mongoose: {
    unsupported_field: '{{field}} meýdany goldanylmaýar',
    decimal_not_decimal128: '{{label}} ýitgisiz Decimal128 görnüşine öwrülip bilinmez',
  },
  invalid_model: 'defineMongooseModel arkaly döredilen model geçirilmeli',
  plain_object_requires_model: 'Adaty obýekt üçin model geçirilmeli',
  record_already_exists: 'Ýazgy eýýäm bar',
  index: {
    help_summary: 'MongoDB indekslerini sinhronlamak',
    load_models: 'Model faýllaryny ýükle',
    diff: 'Sinhronlanmaly indeksleri barla',
    no_pending: 'Sinhronlanmaly indeks ýok',
    select_message: 'Sinhronlanmaly indeksleri saýlaň',
    select_hint: '↑↓ süýşür · Space ýeke/köp saýlaw · a hemmesini saýla · Enter iber',
    confirm:
      'Saýlanan {{count}} indeks sinhronlansynmy? Tassyklamak üçin y, ýatyrmak üçin n',
    cancelled: 'Sinhronlama ýatyryldy',
    nothing_selected: 'Hiç indeks saýlanmady',
    add: 'Goş',
    drop: 'Poz',
    not_connected: 'MongoDB birikdirilmedik; ilki birikdiriň',
    not_tty: 'Bu buýrugy interaktiw terminalda işlediň',
    drop_task: '{{model}} indeksini poz: {{name}}',
    create_task: '{{model}} indeksini goş: {{name}}',
  },
});
