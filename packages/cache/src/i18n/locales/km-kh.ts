import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** km-KH */
export default I18n.satisfies(zh).define({
  wrong_type: 'តម្លៃ​គឺ​ជា​ប្រភេទ​មិន​ត្រឹមត្រូវ។',
  not_integer: 'តម្លៃមិនមែនជាចំនួនគត់ទេ។',
  single_flight_no_result: 'singleFlight មិនបានទទួលលទ្ធផលរួមទេ',
  atomic_keys_mismatch:
    'ចំនួនសោដែលស្គ្រីបអាតូមបានប្រកាសមិនត្រូវគ្នានឹងចំនួនដែលបានផ្តល់ឡើយ បានប្រកាស {{expected}} ពិតប្រាកដ {{actual}}',
  atomic_key_not_allowed: 'ស្គ្រីបអាតូមហាមចូលប្រើសោដែលមិនបានប្រកាស៖ {{key}}',
  atomic_num_keys_invalid: 'numKeys របស់ស្គ្រីបអាតូមត្រូវតែជាចំនួនគត់មិនអវិជ្ជមាន ទទួលបាន៖ {{numKeys}}',
  atomic_result_invalid: 'ស្គ្រីបអាតូមត្រូវតែត្រឡប់ខ្សែអក្សរ',
  atomic_flow_empty_steps: 'steps របស់លំហូរអាតូមមិនអាចទទេបានទេ',
  atomic_flow_bad_key: 'លិបិក្រម KEYS របស់លំហូរអាតូមមិនត្រឹមត្រូវ៖ {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'លិបិក្រម ARGV របស់លំហូរអាតូមមិនត្រឹមត្រូវ៖ {{argv}}',
  atomic_flow_bad_ref: 'ឈ្មោះ ref របស់លំហូរអាតូមមិនត្រឹមត្រូវ៖ {{ref}}',
  atomic_flow_missing_ref: 'លំហូរអាតូមបានប្រើ ref ដែលមិនទាន់បានកំណត់តម្លៃ៖ {{ref}}',
  atomic_flow_no_return: 'លំហូរអាតូមមិនបានដំណើរការ return',
  atomic_flow_bad_number: 'លំហូរអាតូមបានជួបតម្លៃដែលមិនអាចប្រើជាចំនួនកំណត់បាន៖ {{value}}',
  atomic_flow_bad_px: 'ពេលផុតកំណត់នៃលំហូរអាតូមត្រូវតែជាចំនួនគត់វិជ្ជមានគិតជាមិល្លីវិនាទី ទទួលបាន៖ {{px}}',
  atomic_flow_bad_rank: 'សន្ទស្សន៍សំណុំតម្រៀបនៃលំហូរអាតូមត្រូវតែជាចំនួនគត់ ទទួលបាន៖ {{rank}}',
  atomic_flow_empty_cond: 'លក្ខខណ្ឌ and/or របស់លំហូរអាតូមមិនអាចទទេបានទេ',
  atomic_flow_duplicate_key: 'ឈ្មោះសោនៃលំហូរអាតូមស្ទួន៖ {{name}}',
  atomic_flow_unknown_key: 'លំហូរអាតូមបានប្រើឈ្មោះសោដែលមិនបានប្រកាស៖ {{name}}',
  atomic_flow_empty_key_name: 'ឈ្មោះសោនៃលំហូរអាតូមមិនអាចទទេបានទេ',
  atomic_key_missing: 'លំហូរអាតូមខ្វះសោ៖ {{name}}',
  atomic_flow_duplicate_argv: 'ឈ្មោះប៉ារ៉ាម៉ែត្រនៃលំហូរអាតូមស្ទួន៖ {{name}}',
  atomic_flow_unknown_argv: 'លំហូរអាតូមបានប្រើឈ្មោះប៉ារ៉ាម៉ែត្រដែលមិនបានប្រកាស៖ {{name}}',
  atomic_flow_empty_argv_name: 'ឈ្មោះប៉ារ៉ាម៉ែត្រនៃលំហូរអាតូមមិនអាចទទេបានទេ',
  atomic_argv_missing: 'លំហូរអាតូមខ្វះប៉ារ៉ាម៉ែត្រ៖ {{name}}',
});
