import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** kn-IN */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'ಅಮಾನ್ಯ ಬೈಟ್ ಗಾತ್ರ: {{value}}',
  invalid_duration: 'ಅಮಾನ್ಯ ಅವಧಿ: {{value}}',
  missing_env: 'ಪರಿಸರ ವೇರಿಯಬಲ್ ಕಾಣೆಯಾಗಿದೆ: {{name}}',
  locale_missing_default_export: 'ಭಾಷಾ ಪ್ಯಾಕ್‌ನಲ್ಲಿ default export ಇಲ್ಲ: {{file}}',
  locale_invalid_file: 'ಭಾಷಾ ಪ್ಯಾಕ್ ಫೈಲ್ ಹೆಸರು ಅಮಾನ್ಯ: {{file}}',
});
