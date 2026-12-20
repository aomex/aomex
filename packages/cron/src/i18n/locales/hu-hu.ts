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
  invalid_max_old_space_size:
    'Az ütemezett feladat {{command}} maxOldSpaceSize értéke érvénytelen: {{size}} (0-nál nagyobb egész számnak kell lennie, mértékegység: MiB)',
  invalid_max_old_space_size_percentage:
    'Az ütemezett feladat {{command}} maxOldSpaceSize értéke érvénytelen: {{size}} (a százaléknak 0-nál nagyobbnak és legfeljebb 100-nak kell lennie, például 20%)',
  invalid_uv_threadpool_size:
    "Az ütemezett feladat {{command}} uvThreadpoolSize értéke érvénytelen: {{size}} (1 és 1024 közötti egész számnak kell lennie, vagy 'system')",
  invalid_v8_pool_size:
    "Az ütemezett feladat {{command}} v8PoolSize értéke érvénytelen: {{size}} (1 és 16 közötti egész számnak kell lennie, vagy 'system')",
  invalid_malloc_arena_max:
    "Az ütemezett feladat {{command}} mallocArenaMax értéke érvénytelen: {{size}} (0-nál nagyobb egész számnak kell lennie, vagy 'system')",
  task_not_exited:
    'Az ütemezett feladat {{command}} nem fejeződött be normálisan, ezért kényszerítve leállítottuk',
  task_stuck_timeout:
    'Az ütemezett feladat {{command}} több mint {{timeout}} ideig beragadt, ezért kényszerítve leállítottuk',
  task_round_failed:
    'Az ütemezett feladat {{command}} ebben a körben meghiúsult, az ütemezés folytatódik',
  task_lease_failed:
    'Az ütemezett feladat {{command}} nem tartotta fenn a versenyt, és hamarosan újrapróbálja',
});
