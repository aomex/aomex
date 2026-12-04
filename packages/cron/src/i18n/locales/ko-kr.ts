import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ko-KR */
export default I18n.satisfies(zh).define({
  eject: '예약된 작업 목록 내보내기',
  start: '예약된 작업 시작',
  stop: '예약된 작업 중지',
  stats: '예약된 작업의 실행 상태 확인',
  not_started: '예약된 작업이 시작되지 않았습니다. 포트: {{port}}',
  invalid_cron_time: '예약된 작업 {{command}} 의 크론 표현이 잘못되었습니다: {{time}}',
  invalid_port:
    '예약된 작업이 잘못된 서비스 포트를 사용했습니다: {{port}}(유효 범위: 1-65535)',
  invalid_stuck_timeout:
    '예약된 작업 {{command}} 의 멈춤 제한 시간이 잘못되었습니다: {{timeout}}(0보다 커야 합니다)',
  task_not_exited:
    '예약된 작업 {{command}} 이 정상적으로 종료되지 않아 강제 종료했습니다',
  task_stuck_timeout:
    '예약된 작업 {{command}} 이 {{timeout}} 넘게 멈춰 강제 종료했습니다',
  task_round_failed:
    '예약된 작업 {{command}} 이 이번 회차에 실패했고 스케줄링은 계속됩니다',
  task_lease_failed:
    '예약된 작업 {{command}} 이 경쟁 상태를 유지하지 못해 잠시 후 다시 시도합니다',
});
