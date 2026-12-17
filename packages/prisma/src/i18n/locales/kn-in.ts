import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kn-IN */
export default I18n.satisfies(zh).define({
  missing_transaction: 'ಕ್ಲೈಂಟ್‌ನಲ್ಲಿ $transaction ವಿಧಾನವಿಲ್ಲ',
  invalid_transaction_client: 'ವಹಿವಾಟಿನ ಕಾಲ್‌ಬ್ಯಾಕ್ ಅಮಾನ್ಯ ಕ್ಲೈಂಟ್ ಅನ್ನು ಪಡೆಯಿತು',
  nested_transaction_unsupported: 'ಪ್ರಸ್ತುತ ವಹಿವಾಟು ಕ್ಲೈಂಟ್ ಒಳಗೊಂಡ ವಹಿವಾಟುಗಳನ್ನು ಬೆಂಬಲಿಸುವುದಿಲ್ಲ',
  nested_transaction_array: 'ಈಗಾಗಲೇ ತೆರೆದ ವಹಿವಾಟಿನಲ್ಲಿ ಅರೇ ರೂಪವನ್ನು ಬಳಸಲು ಸಾಧ್ಯವಿಲ್ಲ, ಕಾಲ್‌ಬ್ಯಾಕ್ ಬಳಸಿ',
  root_only_inside_transaction:
    'ವಹಿವಾಟು ನಡೆಯುತ್ತಿರುವಾಗ {{method}} ಅನ್ನು ಕರೆಯಲು ಸಾಧ್ಯವಿಲ್ಲ; ಈ ಕರೆ ವಹಿವಾಟಿನ ಹೊರಗಿನ ಕ್ಲೈಂಟ್‌ಗೆ ಹೋಗುವುದಿಲ್ಲ',
  invalid_transaction_input: 'ಈಗಾಗಲೇ ತೆರೆದ ವಹಿವಾಟಿನಲ್ಲಿ ವಹಿವಾಟಿನ ಆರ್ಗ್ಯುಮೆಂಟ್ ಕಾಲ್‌ಬ್ಯಾಕ್ ಫಂಕ್ಷನ್ ಆಗಿರಬೇಕು',
  invalid_extends_result: '$extends ಕ್ಲೈಂಟ್ ವಸ್ತುವನ್ನು ಹಿಂದಿರುಗಿಸಬೇಕು',
  missing_member: '{{method}} ಸಿಗಲಿಲ್ಲ',
  record_already_exists: 'ದಾಖಲೆ ಈಗಾಗಲೇ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ',
});
