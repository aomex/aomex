import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** is-IS */
export default I18n.satisfies(zh).define({
  eject: 'Flytja út skipulagðan verkefnalista',
  start: 'Byrjaðu skipulagt verkefni',
  stop: 'Stöðva skipulögð verkefni',
  stats: 'Athugaðu framkvæmdarstöðu áætlaðra verkefna',
  not_started: 'Áætlað verkefni er ekki ræst, höfn: {{port}}',
  invalid_cron_time: 'Ógild cron tjáning fyrir áætlaða verkið {{command}}: {{time}}',
  invalid_port: 'Áætluðu verkin nota ógilda þjónustugátt: {{port}} (gilt svið: 1-65535)',
  invalid_stuck_timeout:
    'Ógildur tími fyrir fasta verkið {{command}}: {{timeout}} (verður að vera stærri en 0)',
  task_not_exited:
    'Áætlaða verkið {{command}} lauk ekki eðlilega og var þvingað til stöðvunar',
  task_stuck_timeout:
    'Áætlaða verkið {{command}} festist lengur en {{timeout}} og var þvingað til stöðvunar',
  task_round_failed:
    'Áætlaða verkið {{command}} mistókst í þessari lotu og áætlanagerðin heldur áfram',
  task_lease_failed:
    'Áætlaða verkið {{command}} hélt ekki kapphlaupinu við og reynir aftur bráðum',
});
