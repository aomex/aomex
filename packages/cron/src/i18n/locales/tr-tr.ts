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
  task_not_exited:
    'Zamanlanmış görev {{command}} normal şekilde çıkmadı ve zorla sonlandırıldı',
  task_stuck_timeout:
    'Zamanlanmış görev {{command}} {{timeout}} süresinden uzun takıldı ve zorla sonlandırıldı',
  task_round_failed:
    'Zamanlanmış görev {{command}} bu turda başarısız oldu ve zamanlama devam ediyor',
  task_lease_failed:
    'Zamanlanmış görev {{command}} yarışı sürdüremedi ve kısa süre sonra yeniden deneyecek',
});
