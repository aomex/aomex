import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

export const en = I18n.satisfies(zh).define({
  credentials_without_origin:
    'an allow source must be configured explicitly when credentials is true (origin as a concrete origin, whitelist, or function; or allowLocalhost: true); default reflection is not allowed',
  credentials_with_wildcard_origin:
    'origin cannot be "*" when credentials is true: browsers reject this combination; use a concrete origin, a whitelist, or a function that returns a concrete origin',
});
