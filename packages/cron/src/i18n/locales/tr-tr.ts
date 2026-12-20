import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** tr-TR */
export default I18n.satisfies(zh).define({
  eject: 'Zamanlanmış görev listesini dışa aktar',
  start: 'Zamanlanmış bir görevi başlatın',
  stop: 'Zamanlanmış görevleri durdur',
  stats: 'Zamanlanmış görevlerin yürütme durumunu kontrol edin',
  not_started: 'Zamanlanmış görev başlatılmadı, bağlantı noktası: {{port}}',
  invalid_cron_time: 'Zamanlanmış görev {{command}} için geçersiz cron ifadesi: {{time}}',
  invalid_port:
    'Zamanlanmış görevler geçersiz bir hizmet bağlantı noktası kullanıyor: {{port}} (geçerli aralık: 1-65535)',
  invalid_stuck_timeout:
    'Zamanlanmış görev {{command}} için geçersiz takılma süresi: {{timeout}} (0’dan büyük olmalıdır)',
  invalid_max_old_space_size:
    'Zamanlanmış görev {{command}} için geçersiz maxOldSpaceSize: {{size}} (0’dan büyük bir tam sayı olmalıdır, birim MiB)',
  invalid_max_old_space_size_percentage:
    'Zamanlanmış görev {{command}} için geçersiz maxOldSpaceSize: {{size}} (yüzde 0’dan büyük ve en fazla 100 olmalıdır, örneğin 20%)',
  invalid_uv_threadpool_size:
    "Zamanlanmış görev {{command}} için geçersiz uvThreadpoolSize: {{size}} (1 ile 1024 arasında bir tam sayı olmalıdır veya 'system')",
  invalid_v8_pool_size:
    "Zamanlanmış görev {{command}} için geçersiz v8PoolSize: {{size}} (1 ile 16 arasında bir tam sayı olmalıdır veya 'system')",
  invalid_malloc_arena_max:
    "Zamanlanmış görev {{command}} için geçersiz mallocArenaMax: {{size}} (0’dan büyük bir tam sayı olmalıdır veya 'system')",
  task_not_exited:
    'Zamanlanmış görev {{command}} normal şekilde çıkmadı ve zorla sonlandırıldı',
  task_stuck_timeout:
    'Zamanlanmış görev {{command}} {{timeout}} süresinden uzun takıldı ve zorla sonlandırıldı',
  task_round_failed:
    'Zamanlanmış görev {{command}} bu turda başarısız oldu ve zamanlama devam ediyor',
  task_lease_failed:
    'Zamanlanmış görev {{command}} yarışı sürdüremedi ve kısa süre sonra yeniden deneyecek',
});
