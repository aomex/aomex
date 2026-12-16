import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kn-in */
export default I18n.satisfies(zh).define({
  empty_key: 'key ಖಾಲಿ ಇರಬಾರದು',
  invalid_limit: 'limit ಧನಾತ್ಮಕ ಪೂರ್ಣಾಂಕವಾಗಿರಬೇಕು, ಪಡೆದದ್ದು: {{limit}}',
  invalid_amount: 'amount ಎಂಬುದು limit ಮೀರದ ಧನಾತ್ಮಕ ಪೂರ್ಣಾಂಕವಾಗಿರಬೇಕು, ಪಡೆದದ್ದು: {{amount}}',
  invalid_window: 'window.duration ಧನಾತ್ಮಕ ಅವಧಿಯಾಗಿರಬೇಕು, ಪಡೆದದ್ದು: {{duration}}',
  invalid_time_zone: 'window.timeZone ಮಾನ್ಯ IANA ಸಮಯ ವಲಯವಲ್ಲ, ಪಡೆದದ್ದು: {{timeZone}}',
  atomic_payload_invalid: 'ಕೋಟಾದ ಪರಮಾಣು ಸ್ಕ್ರಿಪ್ಟ್ ವಿಶ್ಲೇಷಿಸಲಾಗದ ಫಲಿತಾಂಶವನ್ನು ಹಿಂದಿರುಗಿಸಿತು',
});
