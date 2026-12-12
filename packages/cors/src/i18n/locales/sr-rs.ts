import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sr-RS */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'kada je credentials true, dozvoljeni izvor mora biti eksplicitno konfigurisan (origin: konkretan origin / bela lista / funkcija, ili allowLocalhost: true); podrazumevana refleksija nije dozvoljena',
  credentials_with_wildcard_origin:
    'када је credentials true, origin не сме бити "*": прегледачи не прихватају ту комбинацију; користите конкретан origin, белу листу или функцију која враћа конкретан origin',
});
