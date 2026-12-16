import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mn-mn */
export default I18n.satisfies(zh).define({
  empty_key: 'key хоосон байж болохгүй',
  invalid_limit: 'limit эерэг бүхэл тоо байх ёстой, хүлээн авсан: {{limit}}',
  invalid_amount:
    'amount нь limit-ээс хэтрэхгүй эерэг бүхэл тоо байх ёстой, хүлээн авсан: {{amount}}',
  invalid_window: 'window.duration эерэг хугацаа байх ёстой, хүлээн авсан: {{duration}}',
  invalid_time_zone:
    'window.timeZone хүчинтэй IANA цагийн бүс биш, хүлээн авсан: {{timeZone}}',
  atomic_payload_invalid: 'Квотын атомын скрипт задлан шинжлэх боломжгүй үр дүн буцаалаа',
});
