import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fi-FI */
export default I18n.satisfies(zh).define({
  eject: 'Vie ajoitettu tehtäväluettelo',
  start: 'Aloita ajoitettu tehtävä',
  stop: 'Lopeta ajoitetut tehtävät',
  stats: 'Tarkista ajoitettujen tehtävien suoritustila',
  not_started: 'Ajastettua tehtävää ei ole aloitettu, portti: {{port}}',
  invalid_cron_time:
    'Ajastetun tehtävän {{command}} cron-lauseke on virheellinen: {{time}}',
  invalid_port:
    'Ajastetut tehtävät käyttävät virheellistä palveluporttia: {{port}} (kelvollinen alue: 1-65535)',
  invalid_stuck_timeout:
    'Ajastetun tehtävän {{command}} jumittumisen aikakatkaisu on virheellinen: {{timeout}} (on oltava suurempi kuin 0)',
  task_not_exited:
    'Ajastettu tehtävä {{command}} ei päättynyt normaalisti ja se lopetettiin pakolla',
  task_stuck_timeout:
    'Ajastettu tehtävä {{command}} jumittui yli {{timeout}} ajaksi ja se lopetettiin pakolla',
  task_round_failed:
    'Ajastettu tehtävä {{command}} epäonnistui tällä kierroksella, ja ajastus jatkuu',
  task_lease_failed:
    'Ajastettu tehtävä {{command}} ei ylläpitänyt kilpailua ja yrittää pian uudelleen',
});
