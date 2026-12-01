import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** hr-HR */
export default I18n.satisfies(zh).define({
  services_destroying: 'Usluge se zaustavljaju; nije moguće učitati „{{key}}“',
  invalid_service_export:
    'combineServices["{{key}}"]: potrebna je klasa Service, default izvoz ili modul s točno jednom klasom Service',
});
