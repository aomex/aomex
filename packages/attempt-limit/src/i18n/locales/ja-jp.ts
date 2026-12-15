import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ja-jp */
export default I18n.satisfies(zh).define({
  empty_key: 'key を空にできません',
  invalid_limit: 'limit は正の整数である必要があります。受け取った値：{{limit}}',
  invalid_window:
    'window.duration は正の期間である必要があります。受け取った値：{{duration}}',
  invalid_lockout: 'lockout は正の期間である必要があります。受け取った値：{{lockout}}',
  invalid_window_mode:
    'window.mode は fixed または sliding である必要があります。受け取った値：{{mode}}',
  atomic_payload_invalid: '試行制限の原子スクリプトが解析できない結果を返しました',
});
