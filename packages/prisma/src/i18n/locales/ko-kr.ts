import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ko-KR */
export default I18n.satisfies(zh).define({
  missing_transaction: '클라이언트에 $transaction 메서드가 없습니다',
  invalid_transaction_client: '트랜잭션 콜백이 받은 클라이언트가 올바르지 않습니다',
  nested_transaction_unsupported:
    '현재 트랜잭션 클라이언트는 중첩 트랜잭션을 지원하지 않습니다',
  nested_transaction_array:
    '이미 열린 트랜잭션에서는 배열 형식을 사용할 수 없습니다. 콜백을 사용하세요',
  root_only_inside_transaction:
    '트랜잭션이 진행 중일 때는 {{method}}를 호출할 수 없습니다. 이 호출은 트랜잭션 밖의 클라이언트로 돌아가지 않습니다',
  invalid_transaction_input: '이미 열린 트랜잭션에서는 인수가 콜백 함수여야 합니다',
  invalid_extends_result: '$extends는 클라이언트 객체를 반환해야 합니다',
  missing_member: '{{method}}을(를) 찾을 수 없습니다',
  record_already_exists: '레코드가 이미 존재합니다',
});
