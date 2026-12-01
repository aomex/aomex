import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** 繁體中文（台灣） */
export default I18n.satisfies(zh).define({
  services_destroying: '服務正在關停，無法載入「{{key}}」',
  invalid_service_export:
    'combineServices["{{key}}"]：需要 Service 類、default 匯出，或模組中恰好只有一個 Service 類',
});
