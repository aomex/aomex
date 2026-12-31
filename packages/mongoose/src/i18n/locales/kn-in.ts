import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kn-IN */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} ದಶಮಾಂಶ128 ಪ್ರಕಾರವಾಗಿರಬೇಕು',
      not_in_range: '{{label}} ಅನುಮತಿಸಲಾದ ಮೌಲ್ಯ ಶ್ರೇಣಿಯನ್ನು ಮೀರಿದೆ',
    },
    objectId: {
      must_be_objectId: '{{label}} ObjectId ಪ್ರಕಾರವಾಗಿರಬೇಕು',
    },
  },
  mongoose: {
    unsupported_field: 'ಕ್ಷೇತ್ರ {{field}} ಬೆಂಬಲಿತವಾಗಿಲ್ಲ',
    decimal_not_decimal128: '{{label}} ಅನ್ನು ನಷ್ಟವಿಲ್ಲದೆ Decimal128 ಗೆ ಪರಿವರ್ತಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ',
  },
  invalid_model: 'defineMongooseModel ಮೂಲಕ ರಚಿಸಿದ ಮಾದರಿಯನ್ನು ನೀಡಬೇಕು',
  plain_object_requires_model: 'ಸಾಮಾನ್ಯ ವಸ್ತುವಿಗೆ ಮಾದರಿಯನ್ನು ನೀಡಬೇಕು',
  record_already_exists: 'ದಾಖಲೆ ಈಗಾಗಲೇ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ',
  index: {
    help_summary: 'MongoDB ಸೂಚಿಕೆಗಳನ್ನು ಸಿಂಕ್ ಮಾಡಿ',
    load_models: 'ಮಾದರಿ ಕಡತಗಳನ್ನು ಲೋಡ್ ಮಾಡಿ',
    diff: 'ಸಿಂಕ್ ಮಾಡಬೇಕಾದ ಸೂಚಿಕೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ',
    no_pending: 'ಸಿಂಕ್ ಮಾಡಬೇಕಾದ ಸೂಚಿಕೆಗಳಿಲ್ಲ',
    select_message: 'ಸಿಂಕ್ ಮಾಡಲು ಸೂಚಿಕೆಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    select_hint: '↑↓ ಸರಿಸಿ · Space ಒಂದು/ಹಲವು ಆಯ್ಕೆ · a ಎಲ್ಲವನ್ನೂ ಆಯ್ಕೆಮಾಡಿ · Enter ಸಲ್ಲಿಸಿ',
    confirm: 'ಆಯ್ಕೆಮಾಡಿದ {{count}} ಸೂಚಿಕೆಗಳನ್ನು ಸಿಂಕ್ ಮಾಡಬೇಕೇ? ದೃಢೀಕರಿಸಲು y, ರದ್ದುಪಡಿಸಲು n',
    cancelled: 'ಸಿಂಕ್ ರದ್ದುಪಡಿಸಲಾಗಿದೆ',
    nothing_selected: 'ಯಾವುದೇ ಸೂಚಿಕೆ ಆಯ್ಕೆಯಾಗಿಲ್ಲ',
    add: 'ಸೇರಿಸಿ',
    drop: 'ಅಳಿಸಿ',
    not_connected: 'MongoDB ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ; ಮೊದಲು ಸಂಪರ್ಕಿಸಿ',
    not_tty: 'ಈ ಆಜ್ಞೆಯನ್ನು ಸಂವಾದಾತ್ಮಕ ಟರ್ಮಿನಲ್‌ನಲ್ಲಿ ಚಲಾಯಿಸಿ',
    drop_task: '{{model}} ನ ಸೂಚಿಕೆ {{name}} ಅಳಿಸಿ',
    create_task: '{{model}} ನ ಸೂಚಿಕೆ {{name}} ಸೇರಿಸಿ',
  },
});
