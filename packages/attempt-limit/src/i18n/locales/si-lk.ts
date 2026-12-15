import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** si-lk */
export default I18n.satisfies(zh).define({
  empty_key: 'key හිස් විය නොහැක',
  invalid_limit: 'limit ධන පූර්ණ සංඛ්‍යාවක් විය යුතුය, ලැබුණේ: {{limit}}',
  invalid_window: 'window.duration ධන කාල සීමාවක් විය යුතුය, ලැබුණේ: {{duration}}',
  invalid_lockout: 'lockout ධන කාල සීමාවක් විය යුතුය, ලැබුණේ: {{lockout}}',
  invalid_window_mode: 'window.mode fixed හෝ sliding විය යුතුය, ලැබුණේ: {{mode}}',
  atomic_payload_invalid: 'උත්සාහ සීමාවේ පරමාණුක ස්ක්‍රිප්ටය විග්‍රහ කළ නොහැකි ප්‍රතිඵලයක් ආපසු දුන්නේය',
});
