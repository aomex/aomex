import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** km-KH */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'នៅពេល credentials ជា true ត្រូវកំណត់ប្រភពដែលអនុញ្ញាតជាច្បាស់លាស់ (origin៖ origin ជាក់លាក់ / បញ្ជីស / អនុគមន៍ ឬ allowLocalhost: true)។ ការឆ្លុះបញ្ចាំងលំនាំដើមមិនត្រូវបានអនុញ្ញាតទេ',
  credentials_with_wildcard_origin:
    'នៅពេល credentials ជា true មិនអាចកំណត់ origin ជា "*" បានទេ៖ កម្មវិធីរុករកមិនទទួលយកការរួមបញ្ចូលនេះទេ។ សូមប្តូរទៅ origin ជាក់លាក់ បញ្ជីអនុញ្ញាត ឬមុខងារដែលត្រឡប់ origin ជាក់លាក់',
});
