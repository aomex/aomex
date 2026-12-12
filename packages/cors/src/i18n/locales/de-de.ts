import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** de-DE */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'wenn credentials true ist, muss eine erlaubte Quelle explizit gesetzt werden (origin: konkrete Origin / Whitelist / Funktion, oder allowLocalhost: true); Standard-Reflexion ist nicht erlaubt',
  credentials_with_wildcard_origin:
    'origin darf nicht "*" sein, wenn credentials true ist: Browser akzeptieren diese Kombination nicht; verwenden Sie eine konkrete Origin, eine Whitelist oder eine Funktion, die eine konkrete Origin zurückgibt',
});
