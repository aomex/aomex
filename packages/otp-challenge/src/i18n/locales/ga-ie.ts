import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ga-ie */
export default I18n.satisfies(zh).define({
  empty_pepper: 'ní féidir le pepper a bheith folamh',
  empty_destination: 'ní féidir le destination a bheith folamh',
  invalid_ttl: 'caithfidh ttl a bheith ina fhad dearfach, faighte: {{ttl}}',
  invalid_cooldown:
    'caithfidh cooldown a bheith ina fhad dearfach, faighte: {{cooldown}}',
  invalid_max_attempts:
    'caithfidh maxAttempts a bheith ina shlánuimhir dhearfach, faighte: {{maxAttempts}}',
  invalid_code_length:
    'caithfidh codeLength a bheith ina shlánuimhir idir 4 agus 12, faighte: {{codeLength}}',
});
