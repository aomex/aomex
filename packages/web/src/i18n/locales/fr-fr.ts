import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fr-FR */
export default I18n.satisfies(zh).define({
  validator: {
    file: {
      must_be_file: '{{label}} doit être un fichier',
      too_large: 'Le fichier {{label}} est trop volumineux',
      unsupported_mimetype: "Le type de fichier {{label}} n'est pas pris en charge",
      invalid_mimetype_token:
        'Type de média ou extension de fichier invalide : {{token}}',
    },
  },
  response: {
    redirect: 'Redirection vers {{url}}',
  },
  request: {
    query_missing_content_type: 'Les requêtes QUERY doivent inclure un Content-Type',
  },
});
