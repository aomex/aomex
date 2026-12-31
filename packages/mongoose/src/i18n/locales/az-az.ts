import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** az-AZ */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} Ondalıq128 tipli olmalıdır',
      not_in_range: '{{label}} icazə verilən dəyər diapazonunu keçir',
    },
    objectId: {
      must_be_objectId: '{{label}} ObjectId tipli olmalıdır',
    },
  },
  mongoose: {
    unsupported_field: '{{field}} sahəsi dəstəklənmir',
    decimal_not_decimal128: '{{label}} Decimal128-ə itkisiz çevrilə bilməz',
  },
  invalid_model: 'defineMongooseModel ilə yaradılmış model ötürülməlidir',
  plain_object_requires_model: 'Adi obyekt üçün model ötürülməlidir',
  record_already_exists: 'Qeyd artıq mövcuddur',
  index: {
    help_summary: 'MongoDB indekslərini sinxronlaşdır',
    load_models: 'Model fayllarını yüklə',
    diff: 'Sinxronlaşdırılacaq indeksləri yoxla',
    no_pending: 'Sinxronlaşdırılacaq indeks yoxdur',
    select_message: 'Sinxronlaşdırılacaq indeksləri seçin',
    select_hint: '↑↓ hərəkət · Boşluq tək/çox seçim · a hamısını seç · Enter göndər',
    confirm: 'Seçilmiş {{count}} indeks sinxronlaşdırılsın? Təsdiq üçün y, ləğv üçün n',
    cancelled: 'Sinxronlaşdırma ləğv edildi',
    nothing_selected: 'Heç bir indeks seçilməyib',
    add: 'Əlavə et',
    drop: 'Sil',
    not_connected: 'MongoDB qoşulmayıb; əvvəlcə qoşulun',
    not_tty: 'Bu əmri interaktiv terminalda işə salın',
    drop_task: '{{model}} indeksini sil: {{name}}',
    create_task: '{{model}} indeksini əlavə et: {{name}}',
  },
});
