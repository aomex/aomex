import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lt-LT */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'kai credentials yra true, leidžiamas šaltinis turi būti aiškiai sukonfigūruotas (origin: konkretus origin / baltasis sąrašas / funkcija, arba allowLocalhost: true); numatytasis atspindys neleidžiamas',
  credentials_with_wildcard_origin:
    'kai credentials yra true, origin negali būti "*": naršyklės nepriima šio derinio; naudokite konkretų origin, baltąjį sąrašą arba funkciją, grąžinančią konkretų origin',
});
