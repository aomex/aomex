import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** si-lk */
export default I18n.satisfies(zh).define({
  empty_key: 'key හිස් විය නොහැක',
  invalid_limit: 'limit ධන පූර්ණ සංඛ්‍යාවක් විය යුතුය, ලැබුණේ: {{limit}}',
  invalid_amount: 'amount යනු limit ඉක්මවන ධන පූර්ණ සංඛ්‍යාවක් නොවිය යුතුය, ලැබුණේ: {{amount}}',
  invalid_window: 'window.duration ධන කාල පරාසයක් විය යුතුය, ලැබුණේ: {{duration}}',
  invalid_time_zone: 'window.timeZone වලංගු IANA වේලා කලාපයක් නොවේ, ලැබුණේ: {{timeZone}}',
  atomic_payload_invalid: 'කෝටාවේ පරමාණුක ස්ක්‍රිප්ටය විග්‍රහ කළ නොහැකි ප්‍රතිඵලයක් ආපසු දුන්නේය',
});
