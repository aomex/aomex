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
  invalid_max_old_space_size:
    'Ajastetun tehtävän {{command}} maxOldSpaceSize on virheellinen: {{size}} (on oltava nollaa suurempi kokonaisluku, yksikkö MiB)',
  invalid_max_old_space_size_percentage:
    'Ajastetun tehtävän {{command}} maxOldSpaceSize on virheellinen: {{size}} (prosentin on oltava suurempi kuin 0 eikä yli 100, esimerkiksi 20%)',
  invalid_uv_threadpool_size:
    "Ajastetun tehtävän {{command}} uvThreadpoolSize on virheellinen: {{size}} (on oltava kokonaisluku väliltä 1–1024 tai 'system')",
  invalid_v8_pool_size:
    "Ajastetun tehtävän {{command}} v8PoolSize on virheellinen: {{size}} (on oltava kokonaisluku väliltä 1–16 tai 'system')",
  invalid_malloc_arena_max:
    "Ajastetun tehtävän {{command}} mallocArenaMax on virheellinen: {{size}} (on oltava nollaa suurempi kokonaisluku tai 'system')",
  task_not_exited:
    'Ajastettu tehtävä {{command}} ei päättynyt normaalisti ja se lopetettiin pakolla',
  task_stuck_timeout:
    'Ajastettu tehtävä {{command}} jumittui yli {{timeout}} ajaksi ja se lopetettiin pakolla',
  task_round_failed:
    'Ajastettu tehtävä {{command}} epäonnistui tällä kierroksella, ja ajastus jatkuu',
  task_lease_failed:
    'Ajastettu tehtävä {{command}} ei ylläpitänyt kilpailua ja yrittää pian uudelleen',
});
