import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sl-SI */
export default I18n.satisfies(zh).define({
  validator: {
    file: {
      must_be_file: '{{label}} mora biti datoteka',
      too_large: 'Datoteka {{label}} je prevelika',
      unsupported_mimetype: 'Vrsta datoteke {{label}} ni podprta',
      invalid_mimetype_token: 'Neveljavna vrsta medija ali končnica datoteke: {{token}}',
    },
  },
  response: {
    redirect: 'Preusmerjanje na {{url}}',
  },
  request: {
    query_missing_content_type: 'Zahteva QUERY mora vsebovati Content-Type',
  },
});
