import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uz-UZ */
export default I18n.satisfies(zh).define({
  eject: 'Rejalashtirilgan vazifalar roʻyxatini eksport qilish',
  start: 'Rejalashtirilgan vazifani boshlang',
  stop: "Rejalashtirilgan vazifalarni to'xtating",
  stats: 'Rejalashtirilgan vazifalarning bajarilishi holatini tekshiring',
  not_started: 'Rejalashtirilgan vazifa boshlanmadi, port: {{port}}',
  invalid_cron_time:
    'Rejalashtirilgan vazifa {{command}} cron ifodasi yaroqsiz: {{time}}',
  invalid_port:
    'Rejalashtirilgan vazifalar yaroqsiz xizmat portidan foydalanmoqda: {{port}} (yaroqli diapazon: 1-65535)',
  invalid_stuck_timeout:
    'Rejalashtirilgan vazifa {{command}} tiqilib qolish muddati yaroqsiz: {{timeout}} (0 dan katta bo‘lishi kerak)',
  task_not_exited:
    'Rejalashtirilgan vazifa {{command}} normal yakunlanmadi va majburan to‘xtatildi',
  task_stuck_timeout:
    'Rejalashtirilgan vazifa {{command}} {{timeout}} dan uzoq tiqilib qoldi va majburan to‘xtatildi',
  task_round_failed:
    'Rejalashtirilgan vazifa {{command}} bu bosqichda bajarilmadi, rejalashtirish davom etadi',
  task_lease_failed:
    'Rejalashtirilgan vazifa {{command}} poygani saqlab qololmadi va tez orada qayta urinadi',
});
