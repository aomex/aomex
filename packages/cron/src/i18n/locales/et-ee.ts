import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** et-EE */
export default I18n.satisfies(zh).define({
  eject: 'Ekspordi ajastatud ülesannete loend',
  start: 'Alustage ajastatud toimingut',
  stop: 'Peatage ajastatud ülesanded',
  stats: 'Kontrollige ajastatud ülesannete täitmise olekut',
  not_started: 'Ajastatud ülesannet ei käivitata, port: {{port}}',
  invalid_cron_time: 'Ajastatud ülesande {{command}} cron-avaldis on kehtetu: {{time}}',
  invalid_port:
    'Ajastatud ülesanded kasutavad kehtetut teenuse porti: {{port}} (kehtiv vahemik: 1-65535)',
  invalid_stuck_timeout:
    'Ajastatud ülesande {{command}} kinnijäämise ajalõpp on vigane: {{timeout}} (peab olema suurem kui 0)',
  invalid_max_old_space_size:
    'Ajastatud ülesande {{command}} maxOldSpaceSize on vigane: {{size}} (peab olema täisarv suurem kui 0, ühik MiB)',
  invalid_max_old_space_size_percentage:
    'Ajastatud ülesande {{command}} maxOldSpaceSize on vigane: {{size}} (protsent peab olema suurem kui 0 ja mitte suurem kui 100, näiteks 20%)',
  invalid_uv_threadpool_size:
    "Ajastatud ülesande {{command}} uvThreadpoolSize on vigane: {{size}} (peab olema täisarv vahemikus 1 kuni 1024 või 'system')",
  invalid_v8_pool_size:
    "Ajastatud ülesande {{command}} v8PoolSize on vigane: {{size}} (peab olema täisarv vahemikus 1 kuni 16 või 'system')",
  invalid_malloc_arena_max:
    "Ajastatud ülesande {{command}} mallocArenaMax on vigane: {{size}} (peab olema täisarv suurem kui 0 või 'system')",
  task_not_exited:
    'Ajastatud ülesanne {{command}} ei lõppenud normaalselt ja see sunniti lõpetama',
  task_stuck_timeout:
    'Ajastatud ülesanne {{command}} jäi kinni kauemaks kui {{timeout}} ja see sunniti lõpetama',
  task_round_failed:
    'Ajastatud ülesanne {{command}} selles voorus ebaõnnestus, ajastamine jätkub',
  task_lease_failed:
    'Ajastatud ülesanne {{command}} ei suutnud võidujooksu hoida ja proovib peagi uuesti',
});
