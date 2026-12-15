import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kn-in */
export default I18n.satisfies(zh).define({
  empty_key: 'key ಖಾಲಿ ಇರಬಾರದು',
  invalid_limit: 'limit ಧನಾತ್ಮಕ ಪೂರ್ಣಾಂಕವಾಗಿರಬೇಕು, ಸಿಕ್ಕಿದ್ದು: {{limit}}',
  invalid_window: 'window.duration ಧನಾತ್ಮಕ ಅವಧಿಯಾಗಿರಬೇಕು, ಸಿಕ್ಕಿದ್ದು: {{duration}}',
  invalid_lockout: 'lockout ಧನಾತ್ಮಕ ಅವಧಿಯಾಗಿರಬೇಕು, ಸಿಕ್ಕಿದ್ದು: {{lockout}}',
  invalid_window_mode: 'window.mode fixed ಅಥವಾ sliding ಆಗಿರಬೇಕು, ಸಿಕ್ಕಿದ್ದು: {{mode}}',
  atomic_payload_invalid: 'ಪ್ರಯತ್ನ ಮಿತಿಯ ಪರಮಾಣು ಸ್ಕ್ರಿಪ್ಟ್ ವಿಶ್ಲೇಷಿಸಲಾಗದ ಫಲಿತಾಂಶವನ್ನು ಹಿಂದಿರುಗಿಸಿತು',
});
