import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** id-ID */
export default I18n.satisfies(zh).define({
  services_destroying: 'Layanan sedang dimatikan; tidak dapat memuat «{{key}}»',
  invalid_service_export:
    'combineServices["{{key}}"]: diperlukan kelas Service, ekspor default, atau modul dengan tepat satu kelas Service',
});
