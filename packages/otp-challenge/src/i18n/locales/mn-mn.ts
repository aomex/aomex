import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mn-mn */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper хоосон байж болохгүй',
  empty_destination: 'destination хоосон байж болохгүй',
  invalid_ttl: 'ttl эерэг хугацаа байх ёстой, хүлээн авсан: {{ttl}}',
  invalid_cooldown: 'cooldown эерэг хугацаа байх ёстой, хүлээн авсан: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts эерэг бүхэл тоо байх ёстой, хүлээн авсан: {{maxAttempts}}',
  invalid_code_length:
    'codeLength 4–12-ийн бүхэл тоо байх ёстой, хүлээн авсан: {{codeLength}}',
});
