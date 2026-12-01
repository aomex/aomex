import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** ko-KR */
export default I18n.satisfies(zh).define({
  services_destroying: '서비스가 종료 중이어서 「{{key}}」을(를) 로드할 수 없습니다',
  invalid_service_export:
    'combineServices["{{key}}"]: Service 클래스, default 내보내기, 또는 Service 클래스를 정확히 하나만 내보내는 모듈이 필요합니다',
});
