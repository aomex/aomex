import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ko-KR */
export default I18n.satisfies(zh).define({
  wrong_type: '값의 유형이 잘못되었습니다.',
  not_integer: '값이 정수가 아닙니다.',
  single_flight_no_result: 'singleFlight가 공유 결과를 얻지 못했습니다',
  atomic_keys_mismatch:
    '원자 스크립트가 선언한 키 개수가 전달된 개수와 일치하지 않습니다. 선언 {{expected}}, 실제 {{actual}}',
  atomic_key_not_allowed:
    '원자 스크립트는 선언되지 않은 키에 접근할 수 없습니다: {{key}}',
  atomic_num_keys_invalid:
    '원자 스크립트의 numKeys는 음이 아닌 정수여야 합니다. 받은 값: {{numKeys}}',
  atomic_result_invalid: '원자 스크립트는 문자열을 반환해야 합니다',
  atomic_flow_empty_steps: '원자 흐름의 steps는 비어 있을 수 없습니다',
  atomic_flow_bad_key:
    '원자 흐름의 KEYS 인덱스가 잘못되었습니다: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: '원자 흐름의 ARGV 인덱스가 잘못되었습니다: {{argv}}',
  atomic_flow_bad_ref: '원자 흐름의 ref 이름이 잘못되었습니다: {{ref}}',
  atomic_flow_missing_ref: '원자 흐름이 값이 지정되지 않은 ref를 사용했습니다: {{ref}}',
  atomic_flow_no_return: '원자 흐름이 return을 실행하지 않았습니다',
  atomic_flow_bad_number:
    '원자 흐름이 유한한 숫자로 사용할 수 없는 값을 만났습니다: {{value}}',
  atomic_flow_bad_px:
    '원자 흐름의 만료 시간은 양의 정수 밀리초여야 합니다. 받은 값: {{px}}',
  atomic_flow_bad_rank:
    '원자 흐름의 정렬 집합 인덱스는 정수여야 합니다. 받은 값: {{rank}}',
  atomic_flow_empty_cond: '원자 흐름의 and/or 조건은 비어 있을 수 없습니다',
  atomic_flow_duplicate_key: '원자 흐름의 키 이름이 중복되었습니다: {{name}}',
  atomic_flow_unknown_key: '원자 흐름이 선언되지 않은 키 이름을 사용했습니다: {{name}}',
  atomic_flow_empty_key_name: '원자 흐름의 키 이름은 비어 있을 수 없습니다',
  atomic_key_missing: '원자 흐름에 키가 없습니다: {{name}}',
  atomic_flow_duplicate_argv: '원자 흐름의 인자 이름이 중복되었습니다: {{name}}',
  atomic_flow_unknown_argv:
    '원자 흐름이 선언되지 않은 인자 이름을 사용했습니다: {{name}}',
  atomic_flow_empty_argv_name: '원자 흐름의 인자 이름은 비어 있을 수 없습니다',
  atomic_argv_missing: '원자 흐름에 인자가 없습니다: {{name}}',
});
