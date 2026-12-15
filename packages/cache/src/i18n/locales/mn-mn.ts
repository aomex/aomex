import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mn-MN */
export default I18n.satisfies(zh).define({
  wrong_type: 'Утга буруу төрөлтэй байна',
  not_integer: 'утга нь бүхэл тоо биш юм',
  single_flight_no_result: 'singleFlight хуваалцсан үр дүн авсангүй',
  atomic_keys_mismatch:
    'Атомын скриптийн зарласан түлхүүрийн тоо дамжуулсан тоотой таарахгүй байна, зарласан {{expected}}, бодит {{actual}}',
  atomic_key_not_allowed: 'Атомын скрипт зарлаагүй түлхүүрт хандахыг хориглоно: {{key}}',
  atomic_num_keys_invalid:
    'Атомын скриптийн numKeys сөрөг бус бүхэл тоо байх ёстой, хүлээн авсан: {{numKeys}}',
  atomic_result_invalid: 'Атомын скрипт мөр буцаах ёстой',
  atomic_flow_empty_steps: 'Атомын урсгалын steps хоосон байж болохгүй',
  atomic_flow_bad_key: 'Атомын урсгалын KEYS индекс буруу: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Атомын урсгалын ARGV индекс буруу: {{argv}}',
  atomic_flow_bad_ref: 'Атомын урсгалын ref нэр буруу: {{ref}}',
  atomic_flow_missing_ref: 'Атомын урсгал утга оноогоогүй ref ашиглав: {{ref}}',
  atomic_flow_no_return: 'Атомын урсгал return гүйцэтгэсэнгүй',
  atomic_flow_bad_number:
    'Атомын урсгал төгсгөлтэй тоо болгон ашиглах боломжгүй утгатай тулгарав: {{value}}',
  atomic_flow_bad_px:
    'Атомын урсгалын хугацаа дуусах хугацаа эерэг бүхэл миллисекунд байх ёстой, хүлээн авсан: {{px}}',
  atomic_flow_bad_rank:
    'Атомын урсгалын эрэмбэлсэн олонлогийн индекс бүхэл тоо байх ёстой, хүлээн авсан: {{rank}}',
  atomic_flow_empty_cond: 'Атомын урсгалын and/or нөхцөл хоосон байж болохгүй',
  atomic_flow_duplicate_key: 'Атомын урсгалын түлхүүрийн нэр давхардсан: {{name}}',
  atomic_flow_unknown_key: 'Атомын урсгал зарлаагүй түлхүүрийн нэр ашиглав: {{name}}',
  atomic_flow_empty_key_name: 'Атомын урсгалын түлхүүрийн нэр хоосон байж болохгүй',
  atomic_key_missing: 'Атомын урсгалд түлхүүр дутуу: {{name}}',
  atomic_flow_duplicate_argv: 'Атомын урсгалын параметрийн нэр давхардсан: {{name}}',
  atomic_flow_unknown_argv: 'Атомын урсгал зарлаагүй параметрийн нэр ашиглав: {{name}}',
  atomic_flow_empty_argv_name: 'Атомын урсгалын параметрийн нэр хоосон байж болохгүй',
  atomic_argv_missing: 'Атомын урсгалд параметр дутуу: {{name}}',
});
