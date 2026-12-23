import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ta-IN */
export default I18n.satisfies(zh).define({
  missing_transaction: 'கிளையண்டில் transaction முறை இல்லை',
  invalid_transaction_client: 'பரிவர்த்தனை அழைப்புக்குத் திரும்புதல் செல்லாத கிளையண்டைப் பெற்றது',
  nested_transaction_unsupported:
    'தற்போதைய பரிவர்த்தனை கிளையண்ட் உள்ளமை பரிவர்த்தனைகளை ஆதரிக்கவில்லை',
  root_only_inside_transaction:
    'பரிவர்த்தனை நடைபெறும்போது {{method}} ஐ அழைக்க முடியாது; இந்த அழைப்பு பரிவர்த்தனைக்கு வெளியே உள்ள கிளையண்டிற்குச் செல்லாது',
  invalid_transaction_input:
    'ஏற்கனவே திறந்த பரிவர்த்தனையில் பரிவர்த்தனை மதிப்புரு அழைப்புக்குத் திரும்பும் செயல்பாடாக இருக்க வேண்டும்',
  missing_member: '{{method}} கிடைக்கவில்லை',
  record_already_exists: 'பதிவு ஏற்கனவே உள்ளது',
  invalid_table: 'Drizzle அட்டவணைப் பொருளை அனுப்ப வேண்டும்',
  invalid_output_entity: 'Drizzle அட்டவணை அல்லது காட்சியை அனுப்ப வேண்டும்',
  invalid_enum: 'Drizzle எண்ணை அனுப்ப வேண்டும்',
  invalid_column_value: 'நெடுவரிசை மதிப்பு தவறானது',
});
