import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** nl-NL */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'als credentials true is, moet een toegestane bron expliciet worden geconfigureerd (origin: concrete origin / whitelist / functie, of allowLocalhost: true); standaardreflectie is niet toegestaan',
  credentials_with_wildcard_origin:
    'origin mag geen "*" zijn als credentials true is: browsers accepteren deze combinatie niet; gebruik een concrete origin, een whitelist of een functie die een concrete origin teruggeeft',
});
