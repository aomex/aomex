import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ur-PK */
export default I18n.satisfies(zh).define({
  missing_transaction: 'کلائنٹ میں $transaction طریقہ موجود نہیں',
  invalid_transaction_client: 'ٹرانزیکشن کال بیک کو غلط کلائنٹ ملا',
  nested_transaction_unsupported:
    'موجودہ ٹرانزیکشن کلائنٹ تودرتو ٹرانزیکشن کو سپورٹ نہیں کرتا',
  nested_transaction_array:
    'پہلے سے کھلی ٹرانزیکشن میں ارے کی شکل استعمال نہیں کی جا سکتی، کال بیک استعمال کریں',
  root_only_inside_transaction:
    'ٹرانزیکشن کے دوران {{method}} نہیں بلایا جا سکتا؛ یہ کال ٹرانزیکشن سے باہر کے کلائنٹ پر نہیں جائے گی',
  invalid_transaction_input:
    'پہلے سے کھلی ٹرانزیکشن میں ٹرانزیکشن آرگومنٹ کال بیک فنکشن ہونا چاہیے',
  invalid_extends_result: '$extends کو کلائنٹ آبجیکٹ واپس کرنا چاہیے',
  missing_member: '{{method}} نہیں ملا',
  record_already_exists: 'ریکارڈ پہلے سے موجود ہے',
});
