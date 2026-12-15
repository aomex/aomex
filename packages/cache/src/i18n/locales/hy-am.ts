import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hy-AM */
export default I18n.satisfies(zh).define({
  wrong_type: 'Արժեքը սխալ տեսակի է',
  not_integer: 'արժեքը ամբողջ թիվ չէ',
  single_flight_no_result: 'singleFlight-ը չստացավ համատեղ արդյունք',
  atomic_keys_mismatch:
    'Ատոմային սկրիպտի հայտարարած բանալիների քանակը չի համընկնում փոխանցվածի հետ, հայտարարված {{expected}}, փաստացի {{actual}}',
  atomic_key_not_allowed:
    'Ատոմային սկրիպտն արգելում է մուտք չհայտարարված բանալուն՝ {{key}}',
  atomic_num_keys_invalid:
    'Ատոմային սկրիպտի numKeys-ը պետք է լինի ոչ բացասական ամբողջ թիվ, ստացվել է՝ {{numKeys}}',
  atomic_result_invalid: 'Ատոմային սկրիպտը պետք է վերադարձնի տող',
  atomic_flow_empty_steps: 'Ատոմային հոսքի steps-ը չի կարող դատարկ լինել',
  atomic_flow_bad_key:
    'Ատոմային հոսքի KEYS ինդեքսն անվավեր է՝ {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Ատոմային հոսքի ARGV ինդեքսն անվավեր է՝ {{argv}}',
  atomic_flow_bad_ref: 'Ատոմային հոսքի ref անունն անվավեր է՝ {{ref}}',
  atomic_flow_missing_ref: 'Ատոմային հոսքն օգտագործել է չվերագրված ref՝ {{ref}}',
  atomic_flow_no_return: 'Ատոմային հոսքը չի կատարել return',
  atomic_flow_bad_number:
    'Ատոմային հոսքը հանդիպել է արժեքի, որը չի կարող օգտագործվել որպես վերջավոր թիվ՝ {{value}}',
  atomic_flow_bad_px:
    'Ատոմային հոսքի ժամկետը պետք է լինի դրական ամբողջ թիվ միլիվայրկյաններով, ստացվել է՝ {{px}}',
  atomic_flow_bad_rank:
    'Ատոմային հոսքի դասավորված բազմության ինդեքսը պետք է լինի ամբողջ թիվ, ստացվել է՝ {{rank}}',
  atomic_flow_empty_cond: 'Ատոմային հոսքի and/or պայմանը չի կարող դատարկ լինել',
  atomic_flow_duplicate_key: 'Ատոմային հոսքի բանալու անունը կրկնվում է՝ {{name}}',
  atomic_flow_unknown_key:
    'Ատոմային հոսքն օգտագործել է չհայտարարված բանալու անուն՝ {{name}}',
  atomic_flow_empty_key_name: 'Ատոմային հոսքի բանալու անունը չի կարող դատարկ լինել',
  atomic_key_missing: 'Ատոմային հոսքում բացակայում է բանալին՝ {{name}}',
  atomic_flow_duplicate_argv: 'Ատոմային հոսքի պարամետրի անունը կրկնվում է՝ {{name}}',
  atomic_flow_unknown_argv:
    'Ատոմային հոսքն օգտագործել է չհայտարարված պարամետրի անուն՝ {{name}}',
  atomic_flow_empty_argv_name: 'Ատոմային հոսքի պարամետրի անունը չի կարող դատարկ լինել',
  atomic_argv_missing: 'Ատոմային հոսքում բացակայում է պարամետրը՝ {{name}}',
});
