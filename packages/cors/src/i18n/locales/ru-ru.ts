import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ru-RU */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'при credentials: true необходимо явно настроить разрешённый источник (origin: конкретный origin / белый список / функция, либо allowLocalhost: true); отражение по умолчанию запрещено',
  credentials_with_wildcard_origin:
    'при credentials: true нельзя задавать origin как "*": браузеры не принимают эту комбинацию; укажите конкретный origin, белый список или функцию, возвращающую конкретный origin',
});
