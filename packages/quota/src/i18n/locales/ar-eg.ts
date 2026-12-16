import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ar-eg */
export default I18n.satisfies(zh).define({
  empty_key: 'لا يمكن أن يكون key فارغًا',
  invalid_limit: 'يجب أن يكون limit عددًا صحيحًا موجبًا، المستلم: {{limit}}',
  invalid_amount:
    'يجب أن يكون amount عددًا صحيحًا موجبًا لا يتجاوز limit، المستلم: {{amount}}',
  invalid_window: 'يجب أن تكون window.duration مدة موجبة، المستلم: {{duration}}',
  invalid_time_zone: 'window.timeZone ليست منطقة زمنية IANA صالحة، المستلم: {{timeZone}}',
  atomic_payload_invalid: 'أعاد السكربت الذري للحصّة نتيجة يتعذر تحليلها',
});
