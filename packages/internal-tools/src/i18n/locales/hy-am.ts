import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** hy-AM */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Անվավեր բայթի չափ: {{value}}',
  invalid_duration: 'Անվավեր տևողություն: {{value}}',
  missing_env: 'Բացակայում է միջավայրի փոփոխականը: {{name}}',
  locale_missing_default_export: 'Լեզվի փաթեթում default export չկա: {{file}}',
  locale_invalid_file: 'Լեզվի փաթեթի ֆայլի անունը անվավեր է: {{file}}',
});
