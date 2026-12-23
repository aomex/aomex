import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ur-PK */
export default I18n.satisfies(zh).define({
  missing_transaction: 'کلائنٹ میں transaction طریقہ موجود نہیں',
  invalid_transaction_client: 'ٹرانزیکشن کال بیک کو غلط کلائنٹ ملا',
  nested_transaction_unsupported:
    'موجودہ ٹرانزیکشن کلائنٹ تودرتو ٹرانزیکشن کو سپورٹ نہیں کرتا',
  root_only_inside_transaction:
    'ٹرانزیکشن کے دوران {{method}} نہیں بلایا جا سکتا؛ یہ کال ٹرانزیکشن سے باہر کے کلائنٹ پر نہیں جائے گی',
  invalid_transaction_input:
    'پہلے سے کھلی ٹرانزیکشن میں ٹرانزیکشن آرگومنٹ کال بیک فنکشن ہونا چاہیے',
  missing_member: '{{method}} نہیں ملا',
  record_already_exists: 'ریکارڈ پہلے سے موجود ہے',
  invalid_table: 'Drizzle ٹیبل آبجیکٹ بھیجنا ضروری ہے',
  invalid_output_entity: 'Drizzle ٹیبل یا ویو بھیجنا ضروری ہے',
  invalid_enum: 'Drizzle شمار بھیجنا ضروری ہے',
  invalid_column_value: 'کالم کی قدر غلط ہے',
});
