import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ka-GE */
export default I18n.satisfies(zh).define({
  validator: {
    file: {
      must_be_file: '{{label}} უნდა იყოს ფაილი',
      too_large: '{{label}} ფაილი ძალიან დიდია',
      unsupported_mimetype: 'ფაილის ტიპი {{label}} არ არის მხარდაჭერილი',
      invalid_mimetype_token: 'არასწორი მედიის ტიპი ან ფაილის გაფართოება: {{token}}',
    },
  },
  response: {
    redirect: 'გადამისამართება {{url}} -ზე',
  },
  request: {
    query_missing_content_type: 'QUERY მოთხოვნას უნდა ჰქონდეს Content-Type',
  },
});
