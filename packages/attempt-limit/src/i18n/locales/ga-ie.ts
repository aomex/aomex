import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ga-ie */
export default I18n.satisfies(zh).define({
  empty_key: 'ní féidir le key a bheith folamh',
  invalid_limit: 'caithfidh limit a bheith ina shlánuimhir dhearfach, faighte: {{limit}}',
  invalid_window:
    'caithfidh window.duration a bheith ina fhad dearfach, faighte: {{duration}}',
  invalid_lockout: 'caithfidh lockout a bheith ina fhad dearfach, faighte: {{lockout}}',
  invalid_window_mode:
    'caithfidh window.mode a bheith fixed nó sliding, faighte: {{mode}}',
  atomic_payload_invalid:
    'Thug script adamhach an teorainn iarrachtaí toradh ar ais nach féidir a pharsáil',
});
