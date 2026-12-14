import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kn-in */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper ಖಾಲಿ ಇರಬಾರದು',
  empty_destination: 'destination ಖಾಲಿ ಇರಬಾರದು',
  invalid_ttl: 'ttl ಧನಾತ್ಮಕ ಅವಧಿಯಾಗಿರಬೇಕು, ಸಿಕ್ಕಿದ್ದು: {{ttl}}',
  invalid_cooldown: 'cooldown ಧನಾತ್ಮಕ ಅವಧಿಯಾಗಿರಬೇಕು, ಸಿಕ್ಕಿದ್ದು: {{cooldown}}',
  invalid_max_attempts: 'maxAttempts ಧನಾತ್ಮಕ ಪೂರ್ಣಾಂಕವಾಗಿರಬೇಕು, ಸಿಕ್ಕಿದ್ದು: {{maxAttempts}}',
  invalid_code_length: 'codeLength 4–12 ರ ನಡುವಿನ ಪೂರ್ಣಾಂಕವಾಗಿರಬೇಕು, ಸಿಕ್ಕಿದ್ದು: {{codeLength}}',
});
