import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ml-in */
export default I18n.satisfies(zh).define({
  empty_key: 'key ശൂന്യമായിരിക്കരുത്',
  invalid_limit: 'limit ഒരു ധനാത്മക പൂർണസംഖ്യയായിരിക്കണം, ലഭിച്ചത്: {{limit}}',
  invalid_amount: 'amount limit കവിയാത്ത ധനാത്മക പൂർണസംഖ്യയായിരിക്കണം, ലഭിച്ചത്: {{amount}}',
  invalid_window: 'window.duration ധനാത്മക കാലയളവായിരിക്കണം, ലഭിച്ചത്: {{duration}}',
  invalid_time_zone: 'window.timeZone സാധുവായ IANA സമയമേഖലയല്ല, ലഭിച്ചത്: {{timeZone}}',
  atomic_payload_invalid: 'ക്വോട്ടയുടെ ആറ്റോമിക് സ്ക്രിപ്റ്റ് പാഴ്സ് ചെയ്യാനാകാത്ത ഫലം തിരിച്ചയച്ചു',
});
