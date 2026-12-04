import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** eu-ES */
export default I18n.satisfies(zh).define({
  eject: 'Esportatu programatutako zereginen zerrenda',
  start: 'Hasi programatutako zeregin bat',
  stop: 'Gelditu programatutako zereginak',
  stats: 'Egiaztatu programatutako zereginen exekuzio-egoera',
  not_started: 'Programatutako zeregina ez da hasi, ataka: {{port}}',
  invalid_cron_time:
    'Programatutako ataza {{command}} cron adierazpen baliogabea du: {{time}}',
  invalid_port:
    'Programatutako atazek zerbitzu-portu baliogabea erabiltzen dute: {{port}} (baliozko tartea: 1-65535)',
  invalid_stuck_timeout:
    'Programatutako ataza {{command}} trabaketaren denbora-muga baliogabea da: {{timeout}} (0 baino handiagoa izan behar du)',
  task_not_exited:
    'Programatutako ataza {{command}} ez da behar bezala irten eta behartuta amaitu da',
  task_stuck_timeout:
    'Programatutako ataza {{command}} {{timeout}} baino gehiago egon da trabatuta eta behartuta amaitu da',
  task_round_failed:
    'Programatutako ataza {{command}} huts egin du txanda honetan, eta antolaketa jarraitzen du',
  task_lease_failed:
    'Programatutako ataza {{command}} ezin izan du lasterketa mantendu, eta laster berriro saiatuko da',
});
