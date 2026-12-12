import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hy-AM */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'երբ credentials-ը true է, թույլատրված աղբյուրը պետք է հստակ կարգավորվի (origin՝ կոնկրետ origin / սպիտակ ցուցակ / ֆունկցիա, կամ allowLocalhost: true)։ լռելյայն արտացոլումն արգելված է',
  credentials_with_wildcard_origin:
    'երբ credentials-ը true է, origin-ը չի կարող լինել "*"․ դիտարկիչները չեն ընդունում այս համադրությունը․ օգտագործեք կոնկրետ origin, սպիտակ ցուցակ կամ կոնկրետ origin վերադարձնող ֆունկցիա',
});
