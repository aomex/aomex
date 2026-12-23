import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** lt-LT */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Netinkamas baitų dydis: {{value}}',
  invalid_duration: 'Netinkama trukmė: {{value}}',
  missing_env: 'Trūksta aplinkos kintamojo: {{name}}',
  locale_missing_default_export: 'Kalbos pakete nėra default export: {{file}}',
  locale_invalid_file: 'Netinkamas kalbos paketo failo vardas: {{file}}',
});
