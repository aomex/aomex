import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ur-PK */
export default I18n.satisfies(zh).define({
  wrong_type: 'قدر غلط قسم کی ہے۔',
  not_integer: 'قدر ایک عدد عدد نہیں ہے۔',
  single_flight_no_result: 'singleFlight نے مشترکہ نتیجہ حاصل نہیں کیا',
  atomic_keys_mismatch:
    'ایٹمی اسکرپٹ کی اعلان کردہ کلیدوں کی تعداد دی گئی تعداد سے نہیں ملتی، اعلان {{expected}}، اصل {{actual}}',
  atomic_key_not_allowed: 'ایٹمی اسکرپٹ غیر اعلان شدہ کلید تک رسائی منع کرتا ہے: {{key}}',
  atomic_num_keys_invalid:
    'ایٹمی اسکرپٹ کا numKeys غیر منفی عدد صحیح ہونا چاہیے، موصول: {{numKeys}}',
  atomic_result_invalid: 'ایٹمی اسکرپٹ کو سٹرنگ واپس کرنی چاہیے',
  atomic_flow_empty_steps: 'ایٹمی بہاؤ کا steps خالی نہیں ہو سکتا',
  atomic_flow_bad_key: 'ایٹمی بہاؤ کا KEYS اشاریہ غلط ہے: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'ایٹمی بہاؤ کا ARGV اشاریہ غلط ہے: {{argv}}',
  atomic_flow_bad_ref: 'ایٹمی بہاؤ کا ref نام غلط ہے: {{ref}}',
  atomic_flow_missing_ref:
    'ایٹمی بہاؤ نے ایسا ref استعمال کیا جس کی قدر مقرر نہیں: {{ref}}',
  atomic_flow_no_return: 'ایٹمی بہاؤ نے return نہیں چلایا',
  atomic_flow_bad_number:
    'ایٹمی بہاؤ کو ایسی قدر ملی جسے محدود عدد کے طور پر استعمال نہیں کیا جا سکتا: {{value}}',
  atomic_flow_bad_px:
    'ایٹمی بہاؤ کی میعاد مثبت عدد صحیح ملی سیکنڈ ہونی چاہیے، موصول: {{px}}',
  atomic_flow_bad_rank:
    'ایٹمی بہاؤ کے ترتیب شدہ مجموعے کا اشاریہ عدد صحیح ہونا چاہیے، موصول: {{rank}}',
  atomic_flow_empty_cond: 'ایٹمی بہاؤ کی and/or شرط خالی نہیں ہو سکتی',
  atomic_flow_duplicate_key: 'ایٹمی بہاؤ کا کلید نام دہرایا گیا ہے: {{name}}',
  atomic_flow_unknown_key: 'ایٹمی بہاؤ نے غیر اعلان شدہ کلید نام استعمال کیا: {{name}}',
  atomic_flow_empty_key_name: 'ایٹمی بہاؤ کا کلید نام خالی نہیں ہو سکتا',
  atomic_key_missing: 'ایٹمی بہاؤ میں کلید نہیں ہے: {{name}}',
  atomic_flow_duplicate_argv: 'ایٹمی بہاؤ کا پیرامیٹر نام دہرایا گیا ہے: {{name}}',
  atomic_flow_unknown_argv:
    'ایٹمی بہاؤ نے غیر اعلان شدہ پیرامیٹر نام استعمال کیا: {{name}}',
  atomic_flow_empty_argv_name: 'ایٹمی بہاؤ کا پیرامیٹر نام خالی نہیں ہو سکتا',
  atomic_argv_missing: 'ایٹمی بہاؤ میں پیرامیٹر نہیں ہے: {{name}}',
});
