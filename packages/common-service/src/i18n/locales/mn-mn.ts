import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** mn-MN */
export default I18n.satisfies(zh).define({
  services_destroying: 'Үйлчилгээнүүд унтарч байна; «{{key}}»-г ачаалж чадахгүй',
  invalid_service_export:
    'combineServices["{{key}}"]: Service класс, default экспорт эсвэл яг нэг Service класс экспортлох модуль шаардлагатай',
});
