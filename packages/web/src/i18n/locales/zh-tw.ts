import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** 繁體中文（台灣） */
export default I18n.satisfies(zh).define({
  validator: {
    file: {
      must_be_file: '{{label}}必須為檔案',
      too_large: '{{label}}檔案過大',
      unsupported_mimetype: '{{label}}的檔案類型不受支援',
      invalid_mimetype_token: '無效的媒體類型或檔案副檔名：{{token}}',
    },
  },
  response: {
    redirect: '正在重新導向到 {{url}}',
  },
  request: {
    query_missing_content_type: 'QUERY 請求必須提供 Content-Type',
  },
});
