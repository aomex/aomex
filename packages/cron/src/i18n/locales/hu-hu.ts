import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hu-HU */
export default I18n.satisfies(zh).define({
  eject: 'Ütemezett feladatlista exportálása',
  start: 'Indítson el egy ütemezett feladatot',
  stop: 'Állítsa le az ütemezett feladatokat',
  stats: 'Ellenőrizze az ütemezett feladatok végrehajtási állapotát',
  not_started: 'Az ütemezett feladat nem indul el, port: {{port}}',
  invalid_cron_time:
    'Az ütemezett feladat {{command}} cron kifejezése érvénytelen: {{time}}',
  invalid_port:
    'Az ütemezett feladatok érvénytelen szolgáltatási portot használnak: {{port}} (érvényes tartomány: 1-65535)',
  invalid_stuck_timeout:
    'Az ütemezett feladat {{command}} beragadási időkorlátja érvénytelen: {{timeout}} (0-nál nagyobbnak kell lennie)',
  task_not_exited:
    'Az ütemezett feladat {{command}} nem fejeződött be normálisan, ezért kényszerítve leállítottuk',
  task_stuck_timeout:
    'Az ütemezett feladat {{command}} több mint {{timeout}} ideig beragadt, ezért kényszerítve leállítottuk',
  task_round_failed:
    'Az ütemezett feladat {{command}} ebben a körben meghiúsult, az ütemezés folytatódik',
  task_lease_failed:
    'Az ütemezett feladat {{command}} nem tartotta fenn a versenyt, és hamarosan újrapróbálja',
});
