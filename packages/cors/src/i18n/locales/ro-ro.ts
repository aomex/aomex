import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ro-RO */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'când credentials este true, trebuie configurată explicit o sursă permisă (origin: origine concretă / listă albă / funcție, sau allowLocalhost: true); reflexia implicită nu este permisă',
  credentials_with_wildcard_origin:
    'când credentials este true, origin nu poate fi "*": browserele resping această combinație; folosiți un origin concret, o listă albă sau o funcție care returnează un origin concret',
});
