import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ko-KR */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}}는 Decimal128 유형이어야 합니다.',
      not_in_range: '{{label}}가 허용된 값 범위를 초과합니다.',
    },
    objectId: {
      must_be_objectId: '{{label}}는 ObjectId 유형이어야 합니다.',
    },
  },
  mongoose: {
    unsupported_field: '필드 {{field}}는 지원되지 않습니다',
    decimal_not_decimal128: '{{label}}을(를) 손실 없이 Decimal128로 변환할 수 없습니다',
  },
  invalid_model: 'defineMongooseModel로 만든 모델을 전달해야 합니다',
  plain_object_requires_model: '일반 객체는 모델을 전달해야 합니다',
  record_already_exists: '레코드가 이미 존재합니다',
  index: {
    help_summary: 'MongoDB 인덱스 동기화',
    load_models: '모델 파일 로드',
    diff: '동기화할 인덱스 확인',
    no_pending: '동기화할 인덱스가 없습니다',
    select_message: '동기화할 인덱스 선택',
    select_hint: '↑↓ 이동 · Space 단일/다중 선택 · a 전체 선택 · Enter 제출',
    confirm: '선택한 인덱스 {{count}}개를 동기화할까요? y 확인, n 취소',
    cancelled: '동기화를 취소했습니다',
    nothing_selected: '선택된 인덱스가 없습니다',
    add: '추가',
    drop: '삭제',
    not_connected: 'MongoDB에 연결되어 있지 않습니다. 먼저 연결하세요',
    not_tty: '대화형 터미널에서 이 명령을 실행하세요',
    drop_task: '{{model}} 인덱스 {{name}} 삭제',
    create_task: '{{model}} 인덱스 {{name}} 추가',
  },
});
