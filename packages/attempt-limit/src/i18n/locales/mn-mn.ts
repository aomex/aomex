import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mn-mn */
export default I18n.satisfies(zh).define({
  empty_key: 'key хоосон байж болохгүй',
  invalid_limit: 'limit эерэг бүхэл тоо байх ёстой, хүлээн авсан: {{limit}}',
  invalid_window: 'window.duration эерэг хугацаа байх ёстой, хүлээн авсан: {{duration}}',
  invalid_lockout: 'lockout эерэг хугацаа байх ёстой, хүлээн авсан: {{lockout}}',
  invalid_window_mode:
    'window.mode fixed эсвэл sliding байх ёстой, хүлээн авсан: {{mode}}',
  atomic_payload_invalid:
    'Оролдлогын хязгаарын атомын скрипт задлах боломжгүй үр дүн буцаав',
});
