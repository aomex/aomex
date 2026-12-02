import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fa-IR */
export default I18n.satisfies(zh).define({
  validator: {
    file: {
      must_be_file: '{{label}} باید یک فایل باشد',
      too_large: 'فایل {{label}} خیلی بزرگ است',
      unsupported_mimetype: 'نوع فایل {{label}} پشتیبانی نمی شود',
      invalid_mimetype_token: 'نوع رسانه یا پسوند فایل نامعتبر است: {{token}}',
    },
  },
  response: {
    redirect: 'در حال تغییر مسیر به {{url}}',
  },
  request: {
    query_missing_content_type: 'درخواست QUERY باید دارای Content-Type باشد',
  },
});
