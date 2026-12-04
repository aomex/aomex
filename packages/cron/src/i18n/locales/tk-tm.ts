import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** tk-TM */
export default I18n.satisfies(zh).define({
  eject: 'Meýilleşdirilen meseleler sanawyny eksport ediň',
  start: 'Meýilleşdirilen işe başlaň',
  stop: 'Meýilleşdirilen işleri bes ediň',
  stats: 'Meýilleşdirilen meseleleriň ýerine ýetirilişini barlaň',
  not_started: 'Meýilleşdirilen mesele başlananok, port: {{port}}',
  invalid_cron_time:
    'Meýilleşdirilen tabşyryk {{command}} üçin nädogry kron aňlatmasy: {{time}}',
  invalid_port:
    'Meýilleşdirilen tabşyryklar nädogry hyzmat portuny ulanýar: {{port}} (dogry aralyk: 1-65535)',
  invalid_stuck_timeout:
    'Meýilleşdirilen tabşyryk {{command}} üçin nädogry saklanyp galma möhleti: {{timeout}} (0-dan uly bolmaly)',
  task_not_exited:
    'Meýilleşdirilen tabşyryk {{command}} kadaly tamamlanmady we mejbury duruzyldy',
  task_stuck_timeout:
    'Meýilleşdirilen tabşyryk {{command}} {{timeout}} wagtndan köp saklanyp galdy we mejbury duruzyldy',
  task_round_failed:
    'Meýilleşdirilen tabşyryk {{command}} bu tapgyrda şowsuz boldy, meýilnama dowam edýär',
  task_lease_failed:
    'Meýilleşdirilen tabşyryk {{command}} bäsleşigi saklap bilmedi, gysga wagtdan gaýtadan synanyşar',
});
