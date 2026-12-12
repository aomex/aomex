import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sk-SK */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'ak je credentials true, musí byť explicitne nastavený povolený zdroj (origin: konkrétny origin / whitelist / funkcia, alebo allowLocalhost: true); predvolený odraz nie je povolený',
  credentials_with_wildcard_origin:
    'keď je credentials true, origin nesmie byť "*": prehliadače túto kombináciu neprijímajú; použite konkrétny origin, whitelist alebo funkciu vracajúcu konkrétny origin',
});
