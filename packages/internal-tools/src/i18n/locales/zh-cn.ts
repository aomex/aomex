import { I18n } from '@i18nx/node';

export const zh = I18n.define({
  invalid_bytes: '无效的字节大小：{{value}}',
  invalid_duration: '无效的时长：{{value}}',
  missing_env: '缺少环境变量：{{name}}',
  locale_missing_default_export: '语言包缺少 default export：{{file}}',
  locale_invalid_file: '语言包文件名无效：{{file}}',
});
