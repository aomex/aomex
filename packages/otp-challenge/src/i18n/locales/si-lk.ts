import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** si-lk */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper හිස් විය නොහැක',
  empty_destination: 'destination හිස් විය නොහැක',
  invalid_ttl: 'ttl ධන කාල සීමාවක් විය යුතුය, ලැබුණේ: {{ttl}}',
  invalid_cooldown: 'cooldown ධන කාල සීමාවක් විය යුතුය, ලැබුණේ: {{cooldown}}',
  invalid_max_attempts: 'maxAttempts ධන පූර්ණ සංඛ්‍යාවක් විය යුතුය, ලැබුණේ: {{maxAttempts}}',
  invalid_code_length: 'codeLength 4–12 අතර පූර්ණ සංඛ්‍යාවක් විය යුතුය, ලැබුණේ: {{codeLength}}',
});
