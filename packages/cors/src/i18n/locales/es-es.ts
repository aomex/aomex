import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** es-ES */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'cuando credentials es true, debe configurarse explícitamente un origen permitido (origin: origen concreto / lista blanca / función, o allowLocalhost: true); la reflexión predeterminada no está permitida',
  credentials_with_wildcard_origin:
    'origin no puede ser "*" cuando credentials es true: los navegadores rechazan esta combinación; use un origen concreto, una lista blanca o una función que devuelva un origen concreto',
});
