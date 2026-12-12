import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pt-PT */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'quando credentials for true, uma origem permitida deve ser configurada explicitamente (origin: origem concreta / lista branca / função, ou allowLocalhost: true); a reflexão predefinida não é permitida',
  credentials_with_wildcard_origin:
    'origin não pode ser "*" quando credentials é true: os browsers rejeitam esta combinação; use uma origem concreta, uma lista branca ou uma função que devolva uma origem concreta',
});
