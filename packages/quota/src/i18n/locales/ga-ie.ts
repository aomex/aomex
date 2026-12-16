import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ga-ie */
export default I18n.satisfies(zh).define({
  empty_key: 'Ní féidir le key a bheith folamh',
  invalid_limit: 'Caithfidh limit a bheith ina shlánuimhir dhearfach, faighte: {{limit}}',
  invalid_amount:
    'Caithfidh amount a bheith ina shlánuimhir dhearfach nach mó ná limit, faighte: {{amount}}',
  invalid_window:
    'Caithfidh window.duration a bheith ina fhad dearfach, faighte: {{duration}}',
  invalid_time_zone: 'Ní crios ama IANA bailí é window.timeZone, faighte: {{timeZone}}',
  atomic_payload_invalid:
    'D’fhill scripte adamhach an chuóta toradh nach féidir a pharsáil',
});
