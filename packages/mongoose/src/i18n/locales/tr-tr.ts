import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** tr-TR */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}}, Decimal128 türünde olmalıdır',
      not_in_range: '{{label}} izin verilen değer aralığını aşıyor',
    },
    objectId: {
      must_be_objectId: '{{label}}, ObjectId türünde olmalıdır',
    },
  },
  mongoose: {
    unsupported_field: '{{field}} alanı desteklenmiyor',
    decimal_not_decimal128: '{{label}}, kayıpsız olarak Decimal128 türüne dönüştürülemez',
  },
  invalid_model: 'defineMongooseModel ile oluşturulmuş bir model iletilmelidir',
  plain_object_requires_model: 'Düz nesneler için bir model iletilmelidir',
  record_already_exists: 'Kayıt zaten var',
  index: {
    help_summary: 'MongoDB dizinlerini eşitle',
    load_models: 'Model dosyalarını yükle',
    diff: 'Eşitlenecek dizinleri denetle',
    no_pending: 'Eşitlenecek dizin yok',
    select_message: 'Eşitlenecek dizinleri seçin',
    select_hint: '↑↓ hareket · Boşluk tekli/çoklu seçim · a tümünü seç · Enter gönder',
    confirm: 'Seçilen {{count}} dizin eşitlensin mi? Onay için y, iptal için n',
    cancelled: 'Eşitleme iptal edildi',
    nothing_selected: 'Hiç dizin seçilmedi',
    add: 'Ekle',
    drop: 'Sil',
    not_connected: 'MongoDB bağlı değil; önce bağlanın',
    not_tty: 'Bu komutu etkileşimli bir terminalde çalıştırın',
    drop_task: '{{model}} dizinini sil: {{name}}',
    create_task: '{{model}} dizinini ekle: {{name}}',
  },
});
