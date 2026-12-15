import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kn-IN */
export default I18n.satisfies(zh).define({
  wrong_type: 'ಮೌಲ್ಯವು ತಪ್ಪಾದ ಪ್ರಕಾರವಾಗಿದೆ',
  not_integer: 'ಮೌಲ್ಯವು ಪೂರ್ಣಾಂಕವಲ್ಲ',
  single_flight_no_result: 'singleFlight ಹಂಚಿದ ಫಲಿತಾಂಶವನ್ನು ಪಡೆಯಲಿಲ್ಲ',
  atomic_keys_mismatch:
    'ಪರಮಾಣು ಸ್ಕ್ರಿಪ್ಟ್ ಘೋಷಿಸಿದ ಕೀಲಿ ಸಂಖ್ಯೆ ನೀಡಿದ ಸಂಖ್ಯೆಗೆ ಹೊಂದುವುದಿಲ್ಲ, ಘೋಷಿತ {{expected}}, ವಾಸ್ತವ {{actual}}',
  atomic_key_not_allowed: 'ಪರಮಾಣು ಸ್ಕ್ರಿಪ್ಟ್ ಘೋಷಿಸದ ಕೀಲಿಗೆ ಪ್ರವೇಶವನ್ನು ನಿಷೇಧಿಸುತ್ತದೆ: {{key}}',
  atomic_num_keys_invalid:
    'ಪರಮಾಣು ಸ್ಕ್ರಿಪ್ಟ್‌ನ numKeys ಋಣಾತ್ಮಕವಲ್ಲದ ಪೂರ್ಣಾಂಕವಾಗಿರಬೇಕು, ಸಿಕ್ಕಿದ್ದು: {{numKeys}}',
  atomic_result_invalid: 'ಪರಮಾಣು ಸ್ಕ್ರಿಪ್ಟ್ ಸ್ಟ್ರಿಂಗ್ ಅನ್ನು ಹಿಂದಿರುಗಿಸಬೇಕು',
  atomic_flow_empty_steps: 'ಪರಮಾಣು ಹರಿವಿನ steps ಖಾಲಿ ಇರಬಾರದು',
  atomic_flow_bad_key: 'ಪರಮಾಣು ಹರಿವಿನ KEYS ಸೂಚ್ಯಂಕ ಅಮಾನ್ಯ: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'ಪರಮಾಣು ಹರಿವಿನ ARGV ಸೂಚ್ಯಂಕ ಅಮಾನ್ಯ: {{argv}}',
  atomic_flow_bad_ref: 'ಪರಮಾಣು ಹರಿವಿನ ref ಹೆಸರು ಅಮಾನ್ಯ: {{ref}}',
  atomic_flow_missing_ref: 'ಪರಮಾಣು ಹರಿವು ಮೌಲ್ಯ ನೀಡದ ref ಅನ್ನು ಬಳಸಿದೆ: {{ref}}',
  atomic_flow_no_return: 'ಪರಮಾಣು ಹರಿವು return ಅನ್ನು ಕಾರ್ಯಗತಗೊಳಿಸಲಿಲ್ಲ',
  atomic_flow_bad_number: 'ಪರಮಾಣು ಹರಿವು ಸೀಮಿತ ಸಂಖ್ಯೆಯಾಗಿ ಬಳಸಲಾಗದ ಮೌಲ್ಯವನ್ನು ಎದುರಿಸಿದೆ: {{value}}',
  atomic_flow_bad_px:
    'ಪರಮಾಣು ಹರಿವಿನ ಅವಧಿ ಮುಗಿಯುವ ಕಾಲ ಧನಾತ್ಮಕ ಪೂರ್ಣಾಂಕ ಮಿಲಿಸೆಕೆಂಡ್ ಆಗಿರಬೇಕು, ಸಿಕ್ಕಿದ್ದು: {{px}}',
  atomic_flow_bad_rank: 'ಪರಮಾಣು ಹರಿವಿನ ಕ್ರಮಬದ್ಧ ಸೆಟ್ ಸೂಚ್ಯಂಕ ಪೂರ್ಣಾಂಕವಾಗಿರಬೇಕು, ಸಿಕ್ಕಿದ್ದು: {{rank}}',
  atomic_flow_empty_cond: 'ಪರಮಾಣು ಹರಿವಿನ and/or ಷರತ್ತು ಖಾಲಿ ಇರಬಾರದು',
  atomic_flow_duplicate_key: 'ಪರಮಾಣು ಹರಿವಿನ ಕೀಲಿ ಹೆಸರು ಪುನರಾವರ್ತಿತ: {{name}}',
  atomic_flow_unknown_key: 'ಪರಮಾಣು ಹರಿವು ಘೋಷಿಸದ ಕೀಲಿ ಹೆಸರನ್ನು ಬಳಸಿದೆ: {{name}}',
  atomic_flow_empty_key_name: 'ಪರಮಾಣು ಹರಿವಿನ ಕೀಲಿ ಹೆಸರು ಖಾಲಿ ಇರಬಾರದು',
  atomic_key_missing: 'ಪರಮಾಣು ಹರಿವಿನಲ್ಲಿ ಕೀಲಿ ಇಲ್ಲ: {{name}}',
  atomic_flow_duplicate_argv: 'ಪರಮಾಣು ಹರಿವಿನ ಪ್ಯಾರಾಮೀಟರ್ ಹೆಸರು ಪುನರಾವರ್ತಿತ: {{name}}',
  atomic_flow_unknown_argv: 'ಪರಮಾಣು ಹರಿವು ಘೋಷಿಸದ ಪ್ಯಾರಾಮೀಟರ್ ಹೆಸರನ್ನು ಬಳಸಿದೆ: {{name}}',
  atomic_flow_empty_argv_name: 'ಪರಮಾಣು ಹರಿವಿನ ಪ್ಯಾರಾಮೀಟರ್ ಹೆಸರು ಖಾಲಿ ಇರಬಾರದು',
  atomic_argv_missing: 'ಪರಮಾಣು ಹರಿವಿನಲ್ಲಿ ಪ್ಯಾರಾಮೀಟರ್ ಇಲ್ಲ: {{name}}',
});
