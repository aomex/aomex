import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** el-GR */
export default I18n.satisfies(zh).define({
  services_destroying:
    'Οι υπηρεσίες τερματίζονται· δεν είναι δυνατή η φόρτωση του «{{key}}»',
  invalid_service_export:
    'combineServices["{{key}}"]: απαιτείται κλάση Service, εξαγωγή default ή μονάδα με ακριβώς μία κλάση Service',
});
