import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** ja-JP */
export default I18n.satisfies(zh).define({
  invalid_bytes: '無効なバイトサイズ：{{value}}',
  invalid_duration: '無効な期間：{{value}}',
  missing_env: '環境変数がありません：{{name}}',
  locale_missing_default_export: '言語パックに default export がありません：{{file}}',
  locale_invalid_file: '言語パックのファイル名が無効です：{{file}}',
});
