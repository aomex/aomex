import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** be-BY */
export default I18n.satisfies(zh).define({
  validator: {
    file: {
      must_be_file: '{{label}} павінен быць файлам',
      too_large: 'Файл {{label}} занадта вялікі',
      unsupported_mimetype: 'Тып файла {{label}} не падтрымліваецца',
      invalid_mimetype_token: 'Несапраўдны тып медыя або пашырэнне файла: {{token}}',
    },
  },
  response: {
    redirect: 'Перанакіраванне на {{url}}',
  },
  request: {
    query_missing_content_type: 'Запыт QUERY павінен утрымліваць Content-Type',
  },
});
