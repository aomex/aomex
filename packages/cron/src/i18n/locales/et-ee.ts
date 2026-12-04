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
  task_not_exited:
    'Ajastatud ülesanne {{command}} ei lõppenud normaalselt ja see sunniti lõpetama',
  task_stuck_timeout:
    'Ajastatud ülesanne {{command}} jäi kinni kauemaks kui {{timeout}} ja see sunniti lõpetama',
  task_round_failed:
    'Ajastatud ülesanne {{command}} selles voorus ebaõnnestus, ajastamine jätkub',
  task_lease_failed:
    'Ajastatud ülesanne {{command}} ei suutnud võidujooksu hoida ja proovib peagi uuesti',
});
