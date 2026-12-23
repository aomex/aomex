import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** km-KH */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'ទំហំបៃមិនត្រឹមត្រូវ៖ {{value}}',
  invalid_duration: 'រយៈពេលមិនត្រឹមត្រូវ៖ {{value}}',
  missing_env: 'ខ្វះអថេរបរិស្ថាន៖ {{name}}',
  locale_missing_default_export: 'កញ្ចប់ភាសាខ្វះ default export៖ {{file}}',
  locale_invalid_file: 'ឈ្មោះឯកសារកញ្ចប់ភាសាមិនត្រឹមត្រូវ៖ {{file}}',
});
