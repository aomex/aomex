import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lv-LV */
export default I18n.satisfies(zh).define({
  validator: {
    file: {
      must_be_file: '{{label}} ir jābūt failam',
      too_large: '{{label}} fails ir pārāk liels',
      unsupported_mimetype: 'Faila tips {{label}} netiek atbalstīts',
      invalid_mimetype_token:
        'Nederīgs multivides tips vai faila paplašinājums: {{token}}',
    },
  },
  response: {
    redirect: 'Novirza uz {{url}}',
  },
  request: {
    query_missing_content_type: 'QUERY pieprasījumam jāsatur Content-Type',
  },
});
