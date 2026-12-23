import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** 繁體中文（香港） */
export default I18n.satisfies(zh).define({
  invalid_bytes: '無效的位元組大小：{{value}}',
  invalid_duration: '無效的時長：{{value}}',
  missing_env: '缺少環境變數：{{name}}',
  locale_missing_default_export: '語言包缺少 default export：{{file}}',
  locale_invalid_file: '語言包檔案名稱無效：{{file}}',
});
