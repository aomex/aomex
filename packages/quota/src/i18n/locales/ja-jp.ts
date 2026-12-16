import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ja-jp */
export default I18n.satisfies(zh).define({
  empty_key: 'key を空にできません',
  invalid_limit: 'limit は正の整数である必要があります。受け取った値：{{limit}}',
  invalid_amount:
    'amount は limit 以下の正の整数である必要があります。受け取った値：{{amount}}',
  invalid_window:
    'window.duration は正の期間である必要があります。受け取った値：{{duration}}',
  invalid_time_zone:
    'window.timeZone は有効な IANA タイムゾーンではありません。受け取った値：{{timeZone}}',
  atomic_payload_invalid: 'クォータの原子スクリプトが解析できない結果を返しました',
});
