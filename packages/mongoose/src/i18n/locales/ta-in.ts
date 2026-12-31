import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ta-IN */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} தசம128 வகையாக இருக்க வேண்டும்',
      not_in_range: '{{label}} அனுமதிக்கப்பட்ட மதிப்பு வரம்பை மீறுகிறது',
    },
    objectId: {
      must_be_objectId: '{{label}} ObjectId வகையாக இருக்க வேண்டும்',
    },
  },
  mongoose: {
    unsupported_field: 'புலம் {{field}} ஆதரிக்கப்படவில்லை',
    decimal_not_decimal128: '{{label}} ஐ இழப்பின்றி Decimal128 ஆக மாற்ற முடியாது',
  },
  invalid_model: 'defineMongooseModel மூலம் உருவாக்கிய மாதிரியை அனுப்ப வேண்டும்',
  plain_object_requires_model: 'சாதாரண பொருளுக்கு மாதிரியை அனுப்ப வேண்டும்',
  record_already_exists: 'பதிவு ஏற்கனவே உள்ளது',
  index: {
    help_summary: 'MongoDB குறியீடுகளை ஒத்திசைக்கவும்',
    load_models: 'மாதிரி கோப்புகளை ஏற்றவும்',
    diff: 'ஒத்திசைக்க வேண்டிய குறியீடுகளைச் சரிபார்க்கவும்',
    no_pending: 'ஒத்திசைக்க குறியீடுகள் இல்லை',
    select_message: 'ஒத்திசைக்க குறியீடுகளைத் தேர்ந்தெடுக்கவும்',
    select_hint: '↑↓ நகர்த்து · Space ஒன்று/பல தேர்வு · a அனைத்தையும் தேர்ந்தெடு · Enter சமர்ப்பி',
    confirm: 'தேர்ந்தெடுத்த {{count}} குறியீடுகளை ஒத்திசைக்கவா? உறுதிப்படுத்த y, ரத்து செய்ய n',
    cancelled: 'ஒத்திசைவு ரத்து செய்யப்பட்டது',
    nothing_selected: 'குறியீடு எதுவும் தேர்ந்தெடுக்கப்படவில்லை',
    add: 'சேர்',
    drop: 'நீக்கு',
    not_connected: 'MongoDB இணைக்கப்படவில்லை; முதலில் இணைக்கவும்',
    not_tty: 'இந்த கட்டளையை ஊடாடும் முனையத்தில் இயக்கவும்',
    drop_task: '{{model}} இன் குறியீடு {{name}} ஐ நீக்கு',
    create_task: '{{model}} இன் குறியீடு {{name}} ஐ சேர்',
  },
});
