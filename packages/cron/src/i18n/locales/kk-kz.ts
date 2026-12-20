import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kk-KZ */
export default I18n.satisfies(zh).define({
  eject: 'Жоспарланған тапсырмалар тізімін экспорттау',
  start: 'Жоспарланған тапсырманы бастаңыз',
  stop: 'Жоспарланған тапсырмаларды тоқтатыңыз',
  stats: 'Жоспарланған тапсырмалардың орындалу күйін тексеріңіз',
  not_started: 'Жоспарланған тапсырма іске қосылмаған, порт: {{port}}',
  invalid_cron_time: 'Жоспарланған тапсырма {{command}} cron өрнегі жарамсыз: {{time}}',
  invalid_port:
    'Жоспарланған тапсырмалар жарамсыз қызмет портын пайдаланады: {{port}} (жарамды диапазон: 1-65535)',
  invalid_stuck_timeout:
    'Жоспарланған тапсырма {{command}} тұрып қалу мерзімі жарамсыз: {{timeout}} (0-ден үлкен болуы керек)',
  invalid_max_old_space_size:
    'Жоспарланған тапсырма {{command}} maxOldSpaceSize жарамсыз: {{size}} (0-ден үлкен бүтін сан болуы керек, бірлік MiB)',
  invalid_max_old_space_size_percentage:
    'Жоспарланған тапсырма {{command}} maxOldSpaceSize жарамсыз: {{size}} (пайыз 0-ден үлкен және 100-ден аспауы керек, мысалы 20%)',
  invalid_uv_threadpool_size:
    "Жоспарланған тапсырма {{command}} uvThreadpoolSize жарамсыз: {{size}} (1-ден 1024-ке дейінгі бүтін сан болуы керек, немесе 'system')",
  invalid_v8_pool_size:
    "Жоспарланған тапсырма {{command}} v8PoolSize жарамсыз: {{size}} (1-ден 16-ға дейінгі бүтін сан болуы керек, немесе 'system')",
  invalid_malloc_arena_max:
    "Жоспарланған тапсырма {{command}} mallocArenaMax жарамсыз: {{size}} (0-ден үлкен бүтін сан болуы керек, немесе 'system')",
  task_not_exited:
    'Жоспарланған тапсырма {{command}} қалыпты аяқталмады және мәжбүрлі түрде тоқтатылды',
  task_stuck_timeout:
    'Жоспарланған тапсырма {{command}} {{timeout}} уақыттан артық тұрып қалды және мәжбүрлі түрде тоқтатылды',
  task_round_failed:
    'Жоспарланған тапсырма {{command}} бұл раундта орындалмады, жоспарлау жалғасады',
  task_lease_failed:
    'Жоспарланған тапсырма {{command}} жарысты ұстап тұра алмады, сәлден кейін қайта көреді',
});
