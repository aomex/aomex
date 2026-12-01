import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** th-TH */
export default I18n.satisfies(zh).define({
  services_destroying: 'บริการกำลังปิดตัว ไม่สามารถโหลด「{{key}}」ได้',
  invalid_service_export:
    'combineServices["{{key}}"]: ต้องมีคลาส Service, การส่งออก default หรือโมดูลที่ส่งออกคลาส Service เพียงหนึ่งคลาส',
});
