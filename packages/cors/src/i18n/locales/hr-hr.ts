import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hr-HR */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'kada je credentials true, dopušteni izvor mora biti eksplicitno konfiguriran (origin: konkretni origin / bijela lista / funkcija, ili allowLocalhost: true); zadano refleksija nije dopuštena',
  credentials_with_wildcard_origin:
    'kad je credentials true, origin ne smije biti "*": preglednici ne prihvaćaju tu kombinaciju; koristite konkretan origin, popis dopuštenih ili funkciju koja vraća konkretan origin',
});
