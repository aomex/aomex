import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hi-IN */
export default I18n.satisfies(zh).define({
  wrong_type: 'मान ग़लत प्रकार का है',
  not_integer: 'मान एक पूर्णांक नहीं है',
  single_flight_no_result: 'singleFlight साझा परिणाम प्राप्त नहीं कर सका',
  atomic_keys_mismatch:
    'परमाणु स्क्रिप्ट द्वारा घोषित कुंजी संख्या दी गई संख्या से मेल नहीं खाती, घोषित {{expected}}, वास्तविक {{actual}}',
  atomic_key_not_allowed: 'परमाणु स्क्रिप्ट अघोषित कुंजी तक पहुँच से मना करती है: {{key}}',
  atomic_num_keys_invalid:
    'परमाणु स्क्रिप्ट का numKeys ऋणेतर पूर्णांक होना चाहिए, प्राप्त: {{numKeys}}',
  atomic_result_invalid: 'परमाणु स्क्रिप्ट को स्ट्रिंग लौटानी होगी',
  atomic_flow_empty_steps: 'परमाणु प्रवाह के steps खाली नहीं हो सकते',
  atomic_flow_bad_key: 'परमाणु प्रवाह का KEYS सूचकांक अमान्य है: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'परमाणु प्रवाह का ARGV सूचकांक अमान्य है: {{argv}}',
  atomic_flow_bad_ref: 'परमाणु प्रवाह का ref नाम अमान्य है: {{ref}}',
  atomic_flow_missing_ref:
    'परमाणु प्रवाह ने ऐसा ref उपयोग किया जिसे मान नहीं दिया गया: {{ref}}',
  atomic_flow_no_return: 'परमाणु प्रवाह ने return निष्पादित नहीं किया',
  atomic_flow_bad_number:
    'परमाणु प्रवाह को ऐसा मान मिला जिसे सीमित संख्या के रूप में उपयोग नहीं किया जा सकता: {{value}}',
  atomic_flow_bad_px:
    'परमाणु प्रवाह की समाप्ति अवधि धनात्मक पूर्णांक मिलीसेकंड होनी चाहिए, प्राप्त: {{px}}',
  atomic_flow_bad_rank:
    'परमाणु प्रवाह के क्रमित समुच्चय का सूचकांक पूर्णांक होना चाहिए, प्राप्त: {{rank}}',
  atomic_flow_empty_cond: 'परमाणु प्रवाह की and/or शर्त खाली नहीं हो सकती',
  atomic_flow_duplicate_key: 'परमाणु प्रवाह का कुंजी नाम दोहराया गया है: {{name}}',
  atomic_flow_unknown_key: 'परमाणु प्रवाह ने अघोषित कुंजी नाम उपयोग किया: {{name}}',
  atomic_flow_empty_key_name: 'परमाणु प्रवाह का कुंजी नाम खाली नहीं हो सकता',
  atomic_key_missing: 'परमाणु प्रवाह में कुंजी नहीं है: {{name}}',
  atomic_flow_duplicate_argv: 'परमाणु प्रवाह का पैरामीटर नाम दोहराया गया है: {{name}}',
  atomic_flow_unknown_argv: 'परमाणु प्रवाह ने अघोषित पैरामीटर नाम उपयोग किया: {{name}}',
  atomic_flow_empty_argv_name: 'परमाणु प्रवाह का पैरामीटर नाम खाली नहीं हो सकता',
  atomic_argv_missing: 'परमाणु प्रवाह में पैरामीटर नहीं है: {{name}}',
});
