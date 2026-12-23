import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** si-LK */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'අවලංගු බයිට් ප්‍රමාණය: {{value}}',
  invalid_duration: 'අවලංගු කාලසීමාව: {{value}}',
  missing_env: 'පරිසර විචල්‍යය නැත: {{name}}',
  locale_missing_default_export: 'භාෂා පැකේජයේ default export නැත: {{file}}',
  locale_invalid_file: 'භාෂා පැකේජ ගොනු නාමය වලංගු නැත: {{file}}',
});
