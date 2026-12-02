import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kn-IN */
export default I18n.satisfies(zh).define({
  validator: {
    file: {
      must_be_file: '{{label}} ಒಂದು ಫೈಲ್ ಆಗಿರಬೇಕು',
      too_large: '{{label}} ಫೈಲ್ ತುಂಬಾ ದೊಡ್ಡದಾಗಿದೆ',
      unsupported_mimetype: 'ಫೈಲ್ ಪ್ರಕಾರ {{label}} ಬೆಂಬಲಿತವಾಗಿಲ್ಲ',
      invalid_mimetype_token: 'ಅಮಾನ್ಯ ಮಾಧ್ಯಮ ಪ್ರಕಾರ ಅಥವಾ ಫೈಲ್ ವಿಸ್ತರಣೆ: {{token}}',
    },
  },
  response: {
    redirect: '{{url}} ಗೆ ಮರುನಿರ್ದೇಶಿಸಲಾಗುತ್ತಿದೆ',
  },
  request: {
    query_missing_content_type: 'QUERY ವಿನಂತಿಯಲ್ಲಿ Content-Type ಇರಬೇಕು',
  },
});
