import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ml-in */
export default I18n.satisfies(zh).define({
  empty_key: 'key ശൂന്യമായിരിക്കരുത്',
  invalid_limit: 'limit ഒരു ധനാത്മക പൂർണസംഖ്യയായിരിക്കണം, ലഭിച്ചത്: {{limit}}',
  invalid_window: 'window.duration ഒരു ധനാത്മക കാലയളവായിരിക്കണം, ലഭിച്ചത്: {{duration}}',
  invalid_lockout: 'lockout ഒരു ധനാത്മക കാലയളവായിരിക്കണം, ലഭിച്ചത്: {{lockout}}',
  invalid_window_mode: 'window.mode fixed അല്ലെങ്കിൽ sliding ആയിരിക്കണം, ലഭിച്ചത്: {{mode}}',
  atomic_payload_invalid:
    'ശ്രമപരിധിയുടെ ആറ്റോമിക് സ്ക്രിപ്റ്റ് പാഴ്സ് ചെയ്യാൻ കഴിയാത്ത ഫലം തിരികെ നൽകി',
});
