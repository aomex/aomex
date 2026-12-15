import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ar-eg */
export default I18n.satisfies(zh).define({
  empty_key: 'لا يمكن أن يكون key فارغًا',
  invalid_limit: 'يجب أن يكون limit عددًا صحيحًا موجبًا، المستلم: {{limit}}',
  invalid_window: 'يجب أن تكون window.duration مدة موجبة، المستلم: {{duration}}',
  invalid_lockout: 'يجب أن تكون lockout مدة موجبة، المستلم: {{lockout}}',
  invalid_window_mode: 'يجب أن يكون window.mode هو fixed أو sliding، المستلم: {{mode}}',
  atomic_payload_invalid: 'أعاد السكربت الذري لتقييد المحاولات نتيجة يتعذر تحليلها',
});
