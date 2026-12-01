import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** ja-JP */
export default I18n.satisfies(zh).define({
  services_destroying: 'サービス停止中のため「{{key}}」を読み込めません',
  invalid_service_export:
    'combineServices["{{key}}"]: Service クラス、default エクスポート、または Service クラスをちょうど 1 つだけエクスポートするモジュールが必要です',
});
