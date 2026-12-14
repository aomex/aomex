import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ne-np */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper खाली हुन सक्दैन',
  empty_destination: 'destination खाली हुन सक्दैन',
  invalid_ttl: 'ttl धनात्मक अवधि हुनुपर्छ, प्राप्त: {{ttl}}',
  invalid_cooldown: 'cooldown धनात्मक अवधि हुनुपर्छ, प्राप्त: {{cooldown}}',
  invalid_max_attempts: 'maxAttempts धनात्मक पूर्णांक हुनुपर्छ, प्राप्त: {{maxAttempts}}',
  invalid_code_length: 'codeLength ४–१२ बीचको पूर्णांक हुनुपर्छ, प्राप्त: {{codeLength}}',
});
